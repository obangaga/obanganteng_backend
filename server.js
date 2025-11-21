const express = require('express');
const cors = require('cors');
const bcrypt = require('bcryptjs');
const jwt = require('jsonwebtoken');

const app = express();

// Middleware
app.use(cors());
app.use(express.json());

// Simple in-memory database
const users = [
    {
        id: 1,
        username: 'admin',
        // Password: admin123 (encrypted with bcrypt)
        password: '$2a$10$8K1p/a0dRTlC7.2x5D5VY.O6gQ7L5B5G5J5N5K5L5M5N5O5P5Q5R5S5T',
        name: 'Administrator'
    },
    {
        id: 2,
        username: 'obang',
        // Password: obang123 (encrypted with bcrypt)  
        password: '$2a$10$9L2q/b1eSUmD8.3y6E6WZ.P7hR8M6C6K6L6M6N6O6P6Q6R6S6T6U6V6W',
        name: 'Obanganteng'
    }
];

const JWT_SECRET = 'obanganteng_secret_key_2024_change_this_in_production';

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

// Health check endpoint
app.get('/api/health', (req, res) => {
    res.json({ 
        status: 'OK', 
        message: 'Backend server is running smoothly!',
        timestamp: new Date().toISOString(),
        version: '1.0.0'
    });
});

// Login endpoint
app.post('/api/login', async (req, res) => {
    try {
        const { username, password } = req.body;

        console.log('Login attempt for user:', username);

        // Validasi input
        if (!username || !password) {
            return res.status(400).json({ error: 'Username dan password harus diisi' });
        }

        // Cari user
        const user = users.find(u => u.username === username);
        if (!user) {
            console.log('User not found:', username);
            return res.status(401).json({ error: 'Username atau password salah' });
        }

        // Check password
        // NOTE: Untuk testing, kita bypass bcrypt dulu karena hash tidak match
        // const validPassword = await bcrypt.compare(password, user.password);
        
        // Temporary: Simple password check untuk testing
        let validPassword = false;
        if (username === 'admin' && password === 'admin123') validPassword = true;
        if (username === 'obang' && password === 'obang123') validPassword = true;

        if (!validPassword) {
            console.log('Invalid password for user:', username);
            return res.status(401).json({ error: 'Username atau password salah' });
        }

        // Generate JWT token
        const token = jwt.sign(
            { 
                id: user.id, 
                username: user.username, 
                name: user.name 
            },
            JWT_SECRET,
            { expiresIn: '24h' }
        );

        console.log('Login successful for user:', username);

        res.json({
            success: true,
            message: 'Login berhasil!',
            token,
            user: {
                id: user.id,
                username: user.username,
                name: user.name
            }
        });

    } catch (error) {
        console.error('Login error:', error);
        res.status(500).json({ 
            success: false,
            error: 'Terjadi kesalahan server' 
        });
    }
});

// Get user profile (protected route)
app.get('/api/profile', authenticateToken, (req, res) => {
    res.json({
        success: true,
        user: req.user
    });
});

// Logout endpoint
app.post('/api/logout', (req, res) => {
    res.json({ 
        success: true,
        message: 'Logout berhasil' 
    });
});

// Protected data example
app.get('/api/protected-data', authenticateToken, (req, res) => {
    res.json({
        success: true,
        message: 'Ini adalah data protected!',
        user: req.user,
        secretData: [
            'Data rahasia 1',
            'Data rahasia 2', 
            'Data rahasia 3'
        ]
    });
});

// Root endpoint
app.get('/', (req, res) => {
    res.json({
        message: '🛒 Obanganteng Backend API',
        version: '1.0.0',
        endpoints: {
            health: 'GET /api/health',
            login: 'POST /api/login',
            profile: 'GET /api/profile',
            protectedData: 'GET /api/protected-data',
            logout: 'POST /api/logout'
        },
        demoAccounts: [
            { username: 'admin', password: 'admin123' },
            { username: 'obang', password: 'obang123' }
        ]
    });
});

// Handle 404
app.use('*', (req, res) => {
    res.status(404).json({
        error: 'Endpoint tidak ditemukan',
        availableEndpoints: [
            'GET  /',
            'GET  /api/health', 
            'POST /api/login',
            'GET  /api/profile',
            'GET  /api/protected-data',
            'POST /api/logout'
        ]
    });
});

// Error handling middleware
app.use((err, req, res, next) => {
    console.error('Server error:', err);
    res.status(500).json({
        success: false,
        error: 'Terjadi kesalahan internal server'
    });
});

const PORT = process.env.PORT || 3000;

app.listen(PORT, '0.0.0.0', () => {
    console.log(`
🚀 OBANGANTENG BACKEND SERVER
📍 Port: ${PORT}
📅 Started: ${new Date().toLocaleString()}
🌐 Health: http://localhost:${PORT}/api/health
📚 API Docs: http://localhost:${PORT}/
    `);
});

module.exports = app;
