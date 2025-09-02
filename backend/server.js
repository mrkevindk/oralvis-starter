require('dotenv').config();
const express = require('express');
const cors = require('cors');
const app = express();
const path = require('path');
const authRoutes = require('./routes/auth');
const scansRoutes = require('./routes/scans');

app.use(cors());
app.use(express.json());
app.use(express.urlencoded({ extended: true }));

// ensure uploads folder exists
const fs = require('fs');
const uploadsDir = path.join(__dirname, 'uploads');
if (!fs.existsSync(uploadsDir)) fs.mkdirSync(uploadsDir);

app.use('/api/auth', authRoutes);
app.use('/api/scans', scansRoutes);

const PORT = process.env.PORT || 4000;
app.listen(PORT, () => console.log(`Server running on port ${PORT}`));
