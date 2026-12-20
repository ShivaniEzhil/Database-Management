const Form = document.getElementById('tableForm')
const createTableBtn = document.getElementById('tablecreation');

const fieldContainer = document.getElementById('fieldContainer');
const addFieldName = document.getElementById('addFieldNames');

const tableCreated = document.getElementById('tableCreated');
const tableName = document.getElementById('tableName');
const tableList = document.getElementById('tableList');

const tableDetails = document.getElementById('tableDetails');
const selectedTableName = document.getElementById('selectedTableName');
const fieldDetails = document.getElementById('fieldDetails');
const recordDetails = document.getElementById('recordDetails');

const insertForm = document.getElementById('insertForm');
const insertBtn = document.getElementById('insertBtn');

let selectedTableId = null;

const API_URL = "http://localhost:3000/tables";

createTableBtn.addEventListener('click', () => {
    Form.style.display = 'block';
    tableDetails.style.display = 'none';
});

addFieldName.addEventListener('click', () => {
    const fieldRow = document.createElement('div');
    const newInput = document.createElement('input');
    newInput.type = 'text';
    newInput.placeholder = 'Enter Field Name';

    const newSelect = document.createElement('select');

    const types = ['STRING', 'INTEGER', 'DECIMAL'];

    types.forEach(type => {
        const option = document.createElement('option');
        option.value = type;
        option.textContent = type;
        newSelect.appendChild(option);
    });

    fieldRow.appendChild(newInput);
    fieldRow.appendChild(newSelect);

    fieldContainer.appendChild(fieldRow);
});

tableCreated.addEventListener('click', async () => {
    const enteredTableName = tableName.value.trim();

    if (enteredTableName === '') {
        alert('Please enter a table name');
        return;
    }

    const fieldRows = fieldContainer.children;

    if (fieldRows.length === 0) {
        alert('Please add at least one field');
        return;
    }

    const fields = [];

    for (let row of fieldRows) {

        const fieldName = row.querySelector('input').value.trim();
        const fieldType = row.querySelector('select').value;

        if (fieldName === '') {
            alert('Please enter all field names');
            return;
        }

        fields.push({
            fieldName: fieldName,
            fieldType: fieldType
        });
    }

    try {

        const response = await axios.post(API_URL, {
            tableName: enteredTableName,
            fields: fields
        });

        alert(response.data.message);

        await fetchTables();

        tableName.value = '';
        fieldContainer.innerHTML = '';
        Form.style.display = 'none';

    } catch (error) {

        console.log(error);

        alert(
            error.response?.data?.message ||
            'Error creating table. Please check the backend.'
        );
    }
});

const fetchTables = async () => {
    try {
        const response = await axios.get(API_URL);

        tableList.innerHTML = '';

        response.data.tables.forEach(table => {

            const newTable = document.createElement('div');

            newTable.textContent = table.tableName;

            newTable.addEventListener('click', () => {
                Form.style.display = 'none';
                fetchTableDetails(table.id);
            });

            tableList.appendChild(newTable);

        });

    } catch (error) {
        console.log(error);
        alert('Error fetching tables');
    }
};

fetchTables();


const fetchTableDetails = async (id) => {
    try {
        const response = await axios.get(`${API_URL}/${id}`);

        const table = response.data.table;
        const fields = response.data.fields;
        const records = response.data.records;

        selectedTableId = table.id;

        insertForm.innerHTML = '';

        fields.forEach(field => {

            const label = document.createElement('label');
            label.textContent = field.fieldName;

            const input = document.createElement('input');
            input.type = 'text';
            input.placeholder = `Enter ${field.fieldName}`;
            input.name = field.fieldName;

            insertForm.appendChild(label);
            insertForm.appendChild(input);
            insertForm.appendChild(document.createElement('br'));

        });

        selectedTableName.textContent = table.tableName;

        // Display fields
        fieldDetails.innerHTML = '';

        fields.forEach(field => {
            const fieldItem = document.createElement('p');

            fieldItem.textContent =
                `${field.fieldName} (${field.fieldType})`;

            fieldDetails.appendChild(fieldItem);
        });

        // Display records
        recordDetails.innerHTML = '';

        records.forEach(record => {

            const recordItem = document.createElement('div');

            const recordData = document.createElement('span');
            recordData.textContent = JSON.stringify(record);

            const deleteBtn = document.createElement('button');
            deleteBtn.textContent = 'Delete';

            deleteBtn.addEventListener('click', () => {
                deleteRecord(table.id, record.id);
            });

            recordItem.appendChild(recordData);
            recordItem.appendChild(deleteBtn);

            recordDetails.appendChild(recordItem);

        });

        tableDetails.style.display = 'block';

    } catch (error) {
        console.log(error);
        alert('Error fetching table details');
    }
};

insertBtn.addEventListener('click', async () => {

    if (!selectedTableId) {
        alert('Please select a table first');
        return;
    }

    const inputs = insertForm.querySelectorAll('input');

    const values = {};

    inputs.forEach(input => {
        values[input.name] = input.value;
    });

    // Add the validation here
    const hasEmptyValue = Object.values(values).some(
        value => value.trim() === ''
    );

    if (hasEmptyValue) {
        alert('Please fill in all fields');
        return;
    }

    try {

        const response = await axios.post(
            `${API_URL}/${selectedTableId}/insert`,
            values
        );

        alert(response.data.message);

        await fetchTableDetails(selectedTableId);

    } catch (error) {

        console.log(error);

        alert(
            error.response?.data?.message ||
            'Error inserting values'
        );

    }

});

const deleteRecord = async (tableId, recordId) => {

    const confirmDelete = confirm('Are you sure you want to delete this record?');

    if (!confirmDelete) {
        return;
    }

    try {

        const response = await axios.delete(
            `${API_URL}/${tableId}/records/${recordId}`
        );

        alert(response.data.message);

        await fetchTableDetails(tableId);

    } catch (error) {

        console.log(error);

        alert(
            error.response?.data?.message ||
            'Error deleting record'
        );

    }
};