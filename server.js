const express = require('express');
const cors = require('cors');
const bcrypt = require('bcryptjs');
const jwt = require('jsonwebtoken');
const path = require('path');

const app = express();

// Middleware
app.use(cors());
app.use(express.json());

// Simple database (bisa ganti dengan real database nanti)
const users = [
    {
        id: 1,
        username: 'admin',
        // Password: admin123 (encrypted)
        password: '$2a$10$8K1p/a0dRTlC7.2x5D5VY.O6gQ7L5B5G5J5N5K5L5M5N5O5P5Q5R5S5T',
        name: 'Administrator'
    },
    {
        id: 2,
        username: 'obang',
        // Password: obang123 (encrypted)
        password: '$2a$10$9L2q/b1eSUmD8.3y6E6WZ.P7hR8M6C6K6L6M6N6O6P6Q6R6S6T6U6V6W',
        name: 'Obanganteng'
    }
];

const JWT_SECRET = 'obanganteng_secret_key_2024';

// Auth middleware
function authenticateToken(req, res, next) {
    const authHeader = req.headers['authorization'];
    const token = authHeader && authHeader.split(' ')[1];

    if (!token) {
        return res.status(401).json({ error: 'Access token required' });
    }

    jwt.verify(token, JWT_SECRET, (err, user) => {
        if (err) {
            return res.status(403).json({ error: 'Invalid token' });
        }
        req.user = user;
        next();
    });
}

// Routes
app.post('/api/login', async (req, res) => {
    try {
        const { username, password } = req.body;

        // Cari user
        const user = users.find(u => u.username === username);
        if (!user) {
            return res.status(401).json({ error: 'User tidak ditemukan' });
        }

        // Check password
        const validPassword = await bcrypt.compare(password, user.password);
        if (!validPassword) {
            return res.status(401).json({ error: 'Password salah' });
        }

        // Generate token
        const token = jwt.sign(
            { id: user.id, username: user.username, name: user.name },
            JWT_SECRET,
            { expiresIn: '24h' }
        );

        res.json({
            message: 'Login berhasil',
            token,
            user: {
                id: user.id,
                username: user.username,
                name: user.name
            }
        });

    } catch (error) {
        res.status(500).json({ error: 'Server error' });
    }
});

app.get('/api/profile', authenticateToken, (req, res) => {
    res.json({ user: req.user });
});

app.post('/api/logout', (req, res) => {
    // Since JWT is stateless, we just return success
    res.json({ message: 'Logout berhasil' });
});

// Protected route example
app.get('/api/protected', authenticateToken, (req, res) => {
    res.json({ 
        message: 'Ini data protected', 
        user: req.user,
        data: ['Data rahasia 1', 'Data rahasia 2']
    });
});

const PORT = process.env.PORT || 3000;
app.listen(PORT, () => {
    console.log(`Server running on port ${PORT}`);
});
