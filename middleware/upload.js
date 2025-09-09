// middleware/upload.js
const multer = require('multer');

const storage = multer.memoryStorage(); // file.buffer will be available
const limits = { fileSize: 5 * 1024 * 1024 }; // 5 MB

function fileFilter(req, file, cb) {
  const allowed = ['image/jpeg', 'image/png', 'image/webp'];
  if (allowed.includes(file.mimetype)) return cb(null, true);
  cb(new Error('Only JPG, PNG, WEBP allowed'));
}

const upload = multer({ storage, limits, fileFilter });

module.exports = upload;
