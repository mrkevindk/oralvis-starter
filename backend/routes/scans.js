const express = require('express');
const router = express.Router();
const multer = require('multer');
const cloudinary = require('../utils/cloudinary');
const db = require('../db');
const jwt = require('jsonwebtoken');
const PDFDocument = require('pdfkit');
const fs = require('fs');
const path = require('path');

const upload = multer({ dest: 'uploads/' });
const JWT_SECRET = process.env.JWT_SECRET || 'devsecret';

// middleware: authenticate + attach user
function authMiddleware(req, res, next) {
  const auth = req.headers.authorization;
  if (!auth) return res.status(401).json({ error: 'Missing token' });
  const token = auth.split(' ')[1];
  try {
    const payload = jwt.verify(token, JWT_SECRET);
    req.user = payload;
    next();
  } catch (e) {
    return res.status(401).json({ error: 'Invalid token' });
  }
}

// Technician: upload scan (only technician role)
router.post('/upload', authMiddleware, upload.single('scanImage'), async (req, res) => {
  if (req.user.role !== 'technician') return res.status(403).json({ error: 'Only technicians can upload' });

  const { patientName, patientId, scanType, region } = req.body;
  if (!patientName || !patientId || !scanType || !region) return res.status(400).json({ error: 'Missing fields' });
  if (!req.file) return res.status(400).json({ error: 'Missing image file' });

  try {
    // upload to Cloudinary
    const result = await cloudinary.uploader.upload(req.file.path, {
      folder: 'oralvis_scans'
    });

    const imageUrl = result.secure_url;
    const uploadedAt = new Date().toISOString();

    db.run(
      `INSERT INTO scans(patient_name, patient_id, scan_type, region, image_url, uploaded_at) VALUES(?,?,?,?,?,?)`,
      [patientName, patientId, scanType, region, imageUrl, uploadedAt],
      function (err) {
        // remove temp file
        try { fs.unlinkSync(req.file.path); } catch (e) {}
        if (err) return res.status(500).json({ error: 'DB insert failed' });
        res.json({ id: this.lastID, patientName, patientId, scanType, region, imageUrl, uploadedAt });
      }
    );
  } catch (e) {
    console.error(e);
    // remove temp file on error
    try { fs.unlinkSync(req.file.path); } catch (ex) {}
    res.status(500).json({ error: 'Upload failed' });
  }
});

// Dentist: get all scans (only dentist role)
router.get('/', authMiddleware, (req, res) => {
  if (req.user.role !== 'dentist') return res.status(403).json({ error: 'Only dentists can view scans' });

  db.all('SELECT * FROM scans ORDER BY uploaded_at DESC', (err, rows) => {
    if (err) return res.status(500).json({ error: 'DB error' });
    res.json({ scans: rows });
  });
});

// Download per-scan PDF (accessible to dentist)
router.get('/:id/pdf', authMiddleware, (req, res) => {
  if (req.user.role !== 'dentist') return res.status(403).json({ error: 'Only dentists can generate PDFs' });

  const id = req.params.id;
  db.get('SELECT * FROM scans WHERE id = ?', [id], (err, scan) => {
    if (err || !scan) return res.status(404).json({ error: 'Scan not found' });

    // create PDF in-memory
    const doc = new PDFDocument({ autoFirstPage: true });
    res.setHeader('Content-Type', 'application/pdf');
    res.setHeader('Content-Disposition', `attachment; filename=scan_${scan.id}.pdf`);

    doc.fontSize(18).text('OralVis Scan Report', { align: 'center' });
    doc.moveDown();
    doc.fontSize(12).text(`Patient Name: ${scan.patient_name}`);
    doc.text(`Patient ID: ${scan.patient_id}`);
    doc.text(`Scan Type: ${scan.scan_type}`);
    doc.text(`Region: ${scan.region}`);
    doc.text(`Upload Date: ${scan.uploaded_at}`);
    doc.moveDown();

    // embed remote image if possible - PDFKit supports loading from path or buffer only.
    // We'll download the image to a temp file, embed it, then remove temp file.
    const https = require('https');
    const tmpPath = path.join(__dirname, '..', 'uploads', `tmp_${scan.id}.jpg`);
    const file = fs.createWriteStream(tmpPath);

    https.get(scan.image_url, function(response) {
      response.pipe(file);
      file.on('finish', function() {
        try {
          doc.image(tmpPath, { fit: [400, 400], align: 'center' });
        } catch (e) {
          console.error('PDF image embed failed', e);
        }
        doc.end();
        doc.pipe(res);
        // cleanup temp image after a short delay
        setTimeout(() => { try { fs.unlinkSync(tmpPath); } catch (e) {} }, 2000);
      });
    }).on('error', function(err){ 
      console.error('Image download failed for PDF', err);
      // continue without image
      doc.end();
      doc.pipe(res);
    });
  });
});

module.exports = router;
