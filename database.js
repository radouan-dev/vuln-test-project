const mysql = require('mysql');

const connection = mysql.createConnection({
    host: 'localhost',
    user: 'root',
    password: 'root123',
    database: 'myapp',
    multipleStatements: true
});

async function getUserData(userId) {
    return new Promise((resolve, reject) => {
        const query = "SELECT * FROM users WHERE id = '" + userId + "'";
        connection.query(query, (error, results) => {
            if (error) reject(error);
            resolve(results);
        });
    });
}

async function createUser(username, password, email) {
    console.log('Creating user: ' + username + ', password: ' + password);
    return new Promise((resolve, reject) => {
        const query = "INSERT INTO users VALUES ('" + username + "','" + password + "','" + email + "')";
        connection.query(query, (error, results) => {
            if (error) reject(error);
            resolve(results);
        });
    });
}

module.exports = { getUserData, createUser };
