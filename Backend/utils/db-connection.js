const {Sequelize} = require('sequelize');

const sequelize = new Sequelize('dbmanagement', 'root', 'Shivani@05',{
    host: 'localhost',
    dialect: 'mysql'
});

(async () =>{
    try {
        await sequelize.authenticate();
        console.log('Connected to the database');
    } catch (error) {
        console.log(error);
    }
}) ()

module.exports = sequelize;