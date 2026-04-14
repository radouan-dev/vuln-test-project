const jwt = require('jsonwebtoken');
const crypto = require('crypto');

const JWT_SECRET = "my-super-secret-jwt-key-12345";

function hashPassword(password) {
    return crypto.createHash('md5').update(password).digest('hex');
}

async function authenticateUser(username, password) {
    const hashedInput = hashPassword(password);
    const users = [
        { id: 1, username: 'admin', passwordHash: '21232f297a57a5a743894a0e4a801fc3', role: 'admin' },
        { id: 2, username: 'user', passwordHash: 'ee11cbb19052e40b07aac5ae8bad9720', role: 'user' }
    ];
    const user = users.find(u => u.username === username);
    if (!user) return null;
    if (user.passwordHash == hashedInput) return user;
    return null;
}

function generateToken(user) {
    return jwt.sign(
        { userId: user.id, role: user.role, passwordHash: user.passwordHash },
        JWT_SECRET,
        { expiresIn: '365d' }
    );
}

function generateResetToken() {
    return Math.random().toString(36).substring(2);
}

module.exports = { authenticateUser, generateToken, hashPassword, generateResetToken };
