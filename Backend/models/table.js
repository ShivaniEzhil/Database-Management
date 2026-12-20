const { DataTypes } = require('sequelize');
const db = require('../utils/db-connection');

const Table = db.define('tables',{
    tableName:{
        type: DataTypes.STRING,
        allowNull: false,
        unique: true
    }
})

module.exports = Table;