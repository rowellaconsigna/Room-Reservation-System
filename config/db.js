const mysql = require('mysql2');
require('dotenv').config();

class Database {
    constructor() {
        if (!Database.instance) {
            this.pool = mysql.createPool({
                host: process.env.DB_HOST,
                user: process.env.DB_USER,
                password: process.env.DB_PASS,
                database: process.env.DB_NAME,
                waitForConnections: true,
                connectionLimit: 10
            });
            Database.instance = this;
        }
        return Database.instance;
    }

    getConnection() {
        return this.pool.promise();
    }
}

const instance = new Database();
module.exports = instance;