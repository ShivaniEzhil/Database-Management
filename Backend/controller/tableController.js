const Table = require('../models/table');
const Field = require('../models/fieldName');
const db = require('../utils/db-connection');
const { DataTypes, QueryTypes } = require('sequelize');

const postTable = async (req, res) => {
    const transaction = await db.transaction();

    try {
        const { tableName, fields } = req.body;

        if (!tableName || !/^[a-zA-Z_][a-zA-Z0-9_]*$/.test(tableName)) {
            await transaction.rollback();
            return res.status(400).json({
                message: 'Invalid table name'
            });
        }

        if (!Array.isArray(fields) || fields.length === 0) {
            await transaction.rollback();
            return res.status(400).json({
                message: 'Please provide at least one field'
            });
        }

        const allowedTypes = {
            STRING: DataTypes.STRING,
            INTEGER: DataTypes.INTEGER,
            DECIMAL: DataTypes.DECIMAL(10, 2)
        };

        const fieldNames = fields.map(field => field.fieldName);

        if (
            fields.some(field =>
                !field.fieldName ||
                !/^[a-zA-Z_][a-zA-Z0-9_]*$/.test(field.fieldName) ||
                !allowedTypes[field.fieldType] ||
                field.fieldName.toLowerCase() === 'id'
            ) ||
            new Set(fieldNames.map(name => name.toLowerCase())).size !== fieldNames.length
        ) {
            await transaction.rollback();
            return res.status(400).json({
                message: 'Invalid or duplicate field names or field types'
            });
        }

        const newTable = await Table.create({
            tableName
        }, { transaction });

        const fieldData = fields.map(field => ({
            fieldName: field.fieldName,
            fieldType: field.fieldType,
            tableId: newTable.id
        }));

        await Field.bulkCreate(fieldData, { transaction });

        const columns = {
            id: {
                type: DataTypes.INTEGER,
                primaryKey: true,
                autoIncrement: true,
                allowNull: false
            }
        };

        fields.forEach(field => {
            columns[field.fieldName] = {
                type: allowedTypes[field.fieldType],
                allowNull: true
            };
        });

        await db.getQueryInterface().createTable(
            tableName,
            columns,
            { transaction }
        );

        await transaction.commit();

        res.status(201).json({
            message: 'Table created successfully',
            table: newTable,
            fields: fieldData
        });

    } catch (error) {
        await transaction.rollback();

        res.status(500).json({
            message: 'Error creating table',
            error: error.message
        });
    }
};

const getTables = async (req, res) => {
    try {
        const tables = await Table.findAll({
            attributes: ['id', 'tableName']
        });

        res.status(200).json({
            message: 'Tables fetched successfully',
            tables: tables
        });

    } catch (error) {
        res.status(500).json({
            message: 'Error fetching tables',
            error: error.message
        });
    }
};

const getTableDetails = async (req, res) => {
    try {
        const { id } = req.params;
        const table = await Table.findByPk(id);

        if (!table) {
            return res.status(404).json({
                message: 'Table not found'
            });
        }

        const fields = await Field.findAll({
            where: {
                tableId: table.id
            },
            attributes: ['id', 'fieldName', 'fieldType']
        });

        const tableName = table.tableName;

        const records = await db.query(
            `SELECT * FROM \`${tableName}\``,
            {
                type: QueryTypes.SELECT
            }
        );

        res.status(200).json({
            message: 'Table details fetched successfully',
            table: table,
            fields: fields,
            records: records
        });

    } catch (error) {
        res.status(500).json({
            message: 'Error fetching table details',
            error: error.message
        });
    }
};

const insertValues = async (req, res) => {
    try {
        const { id } = req.params;
        const values = req.body;

        const table = await Table.findByPk(id);

        if (!table) {
            return res.status(404).json({
                message: 'Table not found'
            });
        }

        const fields = await Field.findAll({
            where: {
                tableId: table.id
            }
        });

        const allowedFields = fields.map(field => field.fieldName);

        const submittedFields = Object.keys(values);

        if (
            submittedFields.length === 0 ||
            submittedFields.some(field => !allowedFields.includes(field))
        ) {
            return res.status(400).json({
                message: 'Invalid field names'
            });
        }

        const columns = submittedFields
            .map(field => `\`${field}\``)
            .join(', ');

        const placeholders = submittedFields
            .map(() => '?')
            .join(', ');

        const data = submittedFields.map(field => values[field]);

        await db.query(
            `INSERT INTO \`${table.tableName}\` (${columns}) VALUES (${placeholders})`,
            {
                replacements: data
            }
        );

        res.status(201).json({
            message: 'Values inserted successfully'
        });

    } catch (error) {
        res.status(500).json({
            message: 'Error inserting values',
            error: error.message
        });
    }
};

const deleteRecord = async (req, res) => {
    try {
        const { id, recordId } = req.params;


        const table = await Table.findByPk(id);

        if (!table) {
            return res.status(404).json({
                message: 'Table not found'
            });
        }

        const [result] = await db.query(
            `DELETE FROM \`${table.tableName}\` WHERE id = ?`,
            {
                replacements: [recordId]
            }
        );

        if (result.affectedRows === 0) {
            return res.status(404).json({
                message: 'Record not found'
            });
        }

        res.status(200).json({
            message: 'Record deleted successfully'
        });

    } catch (error) {
        res.status(500).json({
            message: 'Error deleting record',
            error: error.message
        });
    }
};

module.exports = {
    postTable,
    getTables,
    getTableDetails,
    insertValues,
    deleteRecord
};