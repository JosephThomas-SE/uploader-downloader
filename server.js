const express = require('express');
const bodyParser = require('body-parser');
const session = require('express-session');
const path = require('path');
const app = express();
const PORT = 3000;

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
        if (user.role === 'uploader') {
            res.redirect('/upload');
        } else if (user.role === 'downloader') {
            res.redirect('/download');
        }
    } else {
        res.status(401).send('Authentication failed');
    }
});

app.get('/upload', isAuthenticated, authorize('uploader'), (req, res) => {
    res.sendFile(path.join(__dirname, 'uploader.html'));
});

app.get('/download', isAuthenticated, authorize('downloader'), (req, res) => {
    res.sendFile(path.join(__dirname, 'downloader.html'));
});

app.listen(PORT, () => {
    console.log(`server is running at port ${PORT}`);
});
