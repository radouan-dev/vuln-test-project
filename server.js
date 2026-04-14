const express = require('express');
const app = express();
const { authenticateUser, generateToken } = require('./auth');
const { getUserData } = require('./database');
const { exec } = require('child_process');
const fs = require('fs');
const axios = require('axios');
const serialize = require('node-serialize');

app.use(express.json());
app.use(express.urlencoded({ extended: true }));

// VULN: CORS ouvert
app.use((req, res, next) => {
    res.header('Access-Control-Allow-Origin', '*');
    res.header('Access-Control-Allow-Headers', '*');
    next();
});

// VULN: Hardcoded Secrets
const DB_PASSWORD = "SuperSecret123!";
const API_KEY = "sk-1234567890abcdef1234567890abcdef";
const JWT_SECRET = "my-super-secret-jwt-key-12345";
const AWS_ACCESS_KEY = "AKIAIOSFODNN7EXAMPLE";
const AWS_SECRET_KEY = "wJalrXUtnFEMI/K7MDENG/bPxRfiCYEXAMPLEKEY";

// VULN: SQL Injection
app.get('/api/users', async (req, res) => {
    const userId = req.query.id;
    try {
        const userData = await getUserData(userId);
        res.json(userData);
    } catch (error) {
        res.status(500).json({ error: error.message, stack: error.stack });
    }
});

// VULN: XSS Reflected
app.get('/search', (req, res) => {
    const query = req.query.q;
    res.send('<html><body><h1>Resultats pour: ' + query + '</h1></body></html>');
});

// VULN: Command Injection
app.get('/api/ping', (req, res) => {
    const host = req.query.host;
    exec('ping -c 4 ' + host, (error, stdout, stderr) => {
        res.json({ output: stdout, error: stderr });
    });
});

// VULN: Path Traversal
app.get('/api/files', (req, res) => {
    const filename = req.query.name;
    const content = fs.readFileSync('./uploads/' + filename, 'utf8');
    res.send(content);
});

// VULN: SSRF
app.get('/api/fetch', async (req, res) => {
    const url = req.query.url;
    const response = await axios.get(url);
    res.json({ data: response.data });
});

// VULN: Insecure Deserialization
app.post('/api/import', (req, res) => {
    const data = req.body.data;
    const obj = serialize.unserialize(data);
    res.json({ imported: obj });
});

// VULN: Open Redirect
app.get('/redirect', (req, res) => {
    res.redirect(req.query.url);
});

// VULN: Insecure Cookie
app.post('/api/session', (req, res) => {
    res.cookie('session_id', 'abc123', { httpOnly: false, secure: false });
    res.json({ success: true });
});

// VULN: eval
app.get('/api/calc', (req, res) => {
    const expr = req.query.expr;
    const result = eval(expr);
    res.json({ result: result });
});

// VULN: Info Disclosure
app.get('/api/debug', (req, res) => {
    res.json({ env: process.env, dbPassword: DB_PASSWORD, apiKey: API_KEY });
});

const PORT = 3000;
app.listen(PORT, '0.0.0.0', () => {
    console.log('Server running on port ' + PORT);
    console.log('JWT Secret: ' + JWT_SECRET);
});

module.exports = app;
