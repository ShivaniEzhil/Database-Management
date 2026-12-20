const express = require('express');
const router = express.Router();

const tableController = require('../controller/tableController');

router.post('/', tableController.postTable);

router.get('/', tableController.getTables);

router.get('/:id', tableController.getTableDetails);

router.post('/:id/insert', tableController.insertValues);

router.delete('/:id/records/:recordId', tableController.deleteRecord);

module.exports = router;