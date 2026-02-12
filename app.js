const express = require('express');
const app = express();
const connectDb = require('./config/db');
require('dotenv').config();
const router = require('./routes/walletRoute')

connectDb();

app.use(express.json());

app.use('/',router)

const PORT = process.env.PORT;

app.listen( PORT ||3000, () => {
    console.log('server is running...')
}) 