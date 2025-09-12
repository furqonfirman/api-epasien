import multer from 'multer';
import path from 'path';

// Lokasi penyimpanan file
const storage = multer.diskStorage({
  destination: (req, file, cb) => {
    cb(null, 'C:/uploads/gambar');
  },
  filename: (req, file, cb) => {
    const uniqueName = Date.now() + '-' + Math.round(Math.random() * 1e9);
    const ext = path.extname(file.originalname);
    cb(null, uniqueName + ext);
  }
});

// Middleware upload
export const upload = multer({
  storage,
  limits: { fileSize: 2 * 1024 * 1024 }, // max 2MB
  fileFilter: (req, file, cb) => {
    const ext = path.extname(file.originalname).toLowerCase();
    const allowedExt = ['.png', '.jpg', '.jpeg'];

    if (!allowedExt.includes(ext)) {
      // Custom error for invalid file type
      const error = new Error('Hanya file gambar ekstensi .png, .jpg, dan .jpeg yang diizinkan');
      error.status = 400;
      return cb(error);
    }

    cb(null, true);
  }
});
