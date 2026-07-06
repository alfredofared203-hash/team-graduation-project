const multer = require('multer');
const fs = require('fs');

// نتأكد إن فولدر uploads موجود، ولو مش موجود نعمله
const dir = 'uploads';
if (!fs.existsSync(dir)) fs.mkdirSync(dir);

// نحفظ الملف على القرص باسم فريد (الوقت + اسم الملف)
const storage = multer.diskStorage({
  destination: (req, file, cb) => cb(null, dir),
  filename: (req, file, cb) => cb(null, Date.now() + '-' + file.originalname),
});

// أقصى حجم للملف = 10 ميجا
module.exports = multer({ storage, limits: { fileSize: 10 * 1024 * 1024 } });
