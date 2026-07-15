const multer = require('multer');
const path = require('path');
const fs = require('fs');
const crypto = require('crypto');

function makeStorage(subfolder) {
  const dest = path.join(__dirname, '..', 'uploads', subfolder);
  fs.mkdirSync(dest, { recursive: true });
  return multer.diskStorage({
    destination: (req, file, cb) => cb(null, dest),
    filename: (req, file, cb) => {
      const ext = path.extname(file.originalname).toLowerCase() || '.jpg';
      const unique = crypto.randomBytes(8).toString('hex');
      cb(null, `${Date.now()}-${unique}${ext}`);
    },
  });
}

const imageFileFilter = (req, file, cb) => {
  const allowed = ['.jpg', '.jpeg', '.png', '.webp', '.gif'];
  const ext = path.extname(file.originalname).toLowerCase();
  if (!allowed.includes(ext)) {
    return cb(new Error('Only image files (jpg, png, webp, gif) are allowed.'));
  }
  cb(null, true);
};

const uploadProductImage = multer({
  storage: makeStorage('products'),
  fileFilter: imageFileFilter,
  limits: { fileSize: 8 * 1024 * 1024 }, // 8MB
});

const uploadPaymentScreenshot = multer({
  storage: makeStorage('payments'),
  fileFilter: imageFileFilter,
  limits: { fileSize: 8 * 1024 * 1024 },
});

module.exports = { uploadProductImage, uploadPaymentScreenshot };
