const express = require('express');
const app = express();

const cors = require('cors');

const db = require('./utils/db-connection');
const tableRouter = require('./router/tableRouter');

require('./models');

app.use(cors());

app.use(express.json());

app.use('/tables', tableRouter);


db.sync({ alter: true })
    .then(()=>{
        app.listen(3000, ()=>{
            console.log("server is running on port 3000");
        })
    })
    .catch((err)=>{
        console.log(err)
    })