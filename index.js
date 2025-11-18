const express = require('express');
const multer  = require('multer');
const path = require('path');
const fs = require('fs');

const app = express();

// Ensure upload dir exists: public/uploads
const uploadDir = path.join(__dirname, 'public', 'uploads');
fs.mkdirSync(uploadDir, { recursive: true });

const storage = multer.diskStorage({
  destination: function(req, file, cb) {
    cb(null, uploadDir);
  },
  filename: function(req, file, cb) {
    const ext = path.extname(file.originalname);
    const basename = path.basename(file.originalname, ext);
    const timestamp = Date.now();
    cb(null, `${basename}-${timestamp}${ext}`);
  }
});

const upload = multer({ storage });

// Serve static files from "public"
app.use(express.static(path.join(__dirname, 'public')));

app.post('/upload', upload.single('file'), (req, res) => {
  console.log(req.file);
  res.send('File uploaded successfully.');
});

app.get('/listfiles', (req, res) => {
  fs.readdir(uploadDir, (err, files) => {
    if (err) {
      console.error(err);
      return res.status(500).send('An error occurred while retrieving files');
    }
    // Files will be served from /uploads/<filename> since they are under public/uploads
    const urls = files.map(f => `/uploads/${f}`);
    res.json(urls);
  });
});

app.listen(3000, () => {
  console.log('Server started on port 3000');
});