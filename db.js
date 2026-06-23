const mysql = require('mysql2');

const connection = mysql.createConnection({
    host: 'localhost',
    user: 'root',
    password: 'Sqladmin1!',
    database: 'luxury_db'
});

connection.connect((err) => {
    if (err) {
        console.log('Database Error:', err);
    } else {
        console.log('✅ MySQL Connected!');
    }
});

module.exports = connection;