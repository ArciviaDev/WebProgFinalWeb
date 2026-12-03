// Load environment variables from the .env file
require('dotenv').config();

// Import the MySQL package
const mysql = require('mysql2');

// Create a connection pool for the MySQL database
const db = mysql.createPool({
    host: process.env.DB_HOST,
    user: process.env.DB_USER,
    password: process.env.DB_PASSWORD,
    database: process.env.DB_NAME
});

// Allow other JavaScript files to use the database
module.exports = db;
