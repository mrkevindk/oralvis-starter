const express = require('express');
const router = express.Router();
const db = require('../db');
const bcrypt = require('bcryptjs');
const jwt = require('jsonwebtoken');

const JWT_SECRET = process.env.JWT_SECRET || 'devsecret';

// Seed users (for quick testing) - run at server start if table empty
function seedUsers() {
  db.get('SELECT COUNT(*) as count FROM users', (err, row) => {
    if (err) return console.error(err);
    if (row.count === 0) {
      const users = [
        { email: 'tech@example.com', password: bcrypt.hashSync('techpass', 8), role: 'technician' },
        { email: 'dentist@example.com', password: bcrypt.hashSync('dentistpass', 8), role: 'dentist' }
      ];
      const stmt = db.prepare('INSERT INTO users(email,password,role) VALUES(?,?,?)');
      users.forEach(u => stmt.run(u.email, u.password, u.role));
      stmt.finalize();
      console.log('Seeded users.');
    }
  });
}

// call on require
seedUsers();

// login
router.post('/login', (req, res) => {
  const { email, password } = req.body;
  if (!email || !password) return res.status(400).json({ error: 'Email & password required' });

  db.get('SELECT * FROM users WHERE email = ?', [email], (err, user) => {
    if (err) return res.status(500).json({ error: 'DB error' });
    if (!user) return res.status(401).json({ error: 'Invalid credentials' });

    if (!bcrypt.compareSync(password, user.password)) return res.status(401).json({ error: 'Invalid credentials' });

    const token = jwt.sign({ id: user.id, role: user.role, email: user.email }, JWT_SECRET, { expiresIn: '8h' });
    res.json({ token, role: user.role, email: user.email });
  });
});

module.exports = router;
