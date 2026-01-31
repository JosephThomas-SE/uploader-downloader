const express = require('express');
const bodyParser = require('body-parser');
const session = require('express-session');
const path = require('path');
const fs = require('fs');
const app = express();
const PORT = 3000;

// Initialize uploads and logs directories
const uploadsDir = path.join(__dirname, 'uploads');
const logsDir = path.join(__dirname, 'logs');
if (!fs.existsSync(uploadsDir)) fs.mkdirSync(uploadsDir);
if (!fs.existsSync(logsDir)) fs.mkdirSync(logsDir);

// Activity logger
const activityLog = path.join(logsDir, 'activity.log');

function logActivity(username, action, details) {
    const timestamp = new Date().toISOString();
    const logEntry = `[${timestamp}] ${username} - ${action}: ${details}\n`;
    fs.appendFileSync(activityLog, logEntry);
}

app.use(bodyParser.urlencoded({ extended: false}));
app.use(session({
    secret: 'secret-key',
    resave: false,
    saveUninitialized: true
}));

const users = [
    { username: 'uploader', password: 'uploaderPass', role: 'uploader'},
    { username: 'downloader', password: 'downloaderPass', role: 'downloader'}
];

// Authentication middleware
function isAuthenticated(req, res, next) {
    if (req.session.user) {
        return next();
    }
    res.status(401).send('Authentication failed');
}

function authorize(role) {
    return (req, res, next) => {
        if (req.session.user && req.session.user.role === role){
            next();
        } else {
            res.status(403).send('Access denied');
        }
    };
}

app.get('/', (req, res) => {
    res.sendFile(path.join(__dirname, 'index.html'));
});

app.post('/login', (req, res) => {
    const { username, password } = req.body;
    const user = users.find(u => u.username === username && u.password === password);

    if (user) {
        req.session.user = user;
        logActivity(username, 'LOGIN', `${user.role} user logged in`);
        if (user.role === 'uploader') {
            res.redirect('/upload');
        } else if (user.role === 'downloader') {
            res.redirect('/download');
        }
    } else {
        logActivity(username || 'unknown', 'LOGIN_FAILED', 'Invalid credentials');
        res.status(401).send('Authentication failed');
    }
});

app.get('/upload', isAuthenticated, authorize('uploader'), (req, res) => {
    res.sendFile(path.join(__dirname, 'uploader.html'));
});

app.get('/download', isAuthenticated, authorize('downloader'), (req, res) => {
    res.sendFile(path.join(__dirname, 'downloader.html'));
});

// Get uploaded files list
app.get('/api/files', isAuthenticated, (req, res) => {
    try {
        const files = fs.readdirSync(uploadsDir).map(file => ({
            name: file,
            size: fs.statSync(path.join(uploadsDir, file)).size,
            uploadedAt: fs.statSync(path.join(uploadsDir, file)).mtime
        }));
        res.json(files);
    } catch (error) {
        res.json([]);
    }
});

// Logout
app.post('/logout', isAuthenticated, (req, res) => {
    const username = req.session.user.username;
    logActivity(username, 'LOGOUT', 'User logged out');
    req.session.destroy((err) => {
        if (err) {
            return res.status(500).send('Logout failed');
        }
        res.redirect('/');
    });
});

// Activity logs (admin access could be added later)
app.get('/api/logs', (req, res) => {
    try {
        const logs = fs.readFileSync(activityLog, 'utf-8').split('\n').filter(l => l);
        res.json(logs);
    } catch (error) {
        res.json([]);
    }
});

app.listen(PORT, () => {
    console.log(`server is running at port ${PORT}`);
});
