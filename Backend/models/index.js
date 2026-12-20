const Table = require('./table');
const Field = require('./fieldName');

//one to many
Table.hasMany(Field);
Field.belongsTo(Table);

module.exports = {
    Table,
    Field
};