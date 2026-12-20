const { DataTypes } = require('sequelize');
const db = require('../utils/db-connection');

const Field = db.define('field', {
    fieldName: {
        type: DataTypes.STRING,
        allowNull: false
    },

    fieldType: {
        type: DataTypes.ENUM('STRING', 'INTEGER', 'DECIMAL'),
        allowNull: false
    }
});

module.exports = Field;