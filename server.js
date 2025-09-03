const express = require('express');
const bodyParser = require('body-parser');
const cors = require('cors');
const mysql = require('mysql2');
const app = express();
const PORT = 3000;

app.use(cors());
app.use(bodyParser.json());

// MySQL connection
const db = mysql.createConnection({
    host: 'localhost',
    user: 'root',         // default XAMPP user
    password: '',         // default XAMPP password is empty
    database: 'login_register'
});

db.connect(err => {
    if (err) throw err;
    console.log('Connected to MySQL database.');
});

// Register endpoint
app.post('/register', (req, res) => {
    const { username, email, password } = req.body;
    if (!username || !email || !password) {
        return res.status(400).json({ message: 'All fields are required' });
    }
    db.query(
        'INSERT INTO users (username, email, password) VALUES (?, ?, ?)',
        [username, email, password],
        (err, result) => {
            if (err) {
                if (err.code === 'ER_DUP_ENTRY') {
                    return res.status(400).json({ message: 'Username or email already exists' });
                }
                return res.status(500).json({ message: 'Database error' });
            }
            res.json({ message: 'Registration successful' });
        }
    );
});

// Login endpoint
app.post('/login', (req, res) => {
    const { username, password } = req.body;
    db.query(
        'SELECT * FROM users WHERE (username = ? OR email = ?) AND password = ?',
        [username, username, password],
        (err, results) => {
            if (err) return res.status(500).json({ message: 'Database error' });
            if (results.length === 0) return res.status(401).json({ message: 'Invalid credentials' });
            res.json({ message: 'Login successful' });
        }
    );
});

// Get all users
app.get('/users', (req, res) => {
    db.query('SELECT id, username, email FROM users', (err, results) => {
        if (err) return res.status(500).json({ message: 'Database error' });
        res.json(results);
    });
});

// Delete user
app.delete('/users/:id', (req, res) => {
    db.query('DELETE FROM users WHERE id = ?', [req.params.id], (err, result) => {
        if (err) return res.status(500).json({ message: 'Database error' });
        res.json({ message: 'User deleted' });
    });
});

// Edit user
app.put('/users/:id', (req, res) => {
    const { username, email } = req.body;
    db.query(
        'UPDATE users SET username = ?, email = ? WHERE id = ?',
        [username, email, req.params.id],
        (err, result) => {
            if (err) {
                if (err.code === 'ER_DUP_ENTRY') {
                    return res.status(400).json({ message: 'Username or email already exists' });
                }
                return res.status(500).json({ message: 'Database error' });
            }
            res.json({ message: 'User updated' });
        }
    );
});

app.listen(PORT, () => {
    console.log(`Server running on http://localhost:${PORT}`);
});