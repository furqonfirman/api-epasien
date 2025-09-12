import { upload } from '../middleware/upload-middleware.js';

export const uploadSingle = upload.single('gambar');
export const uploadMultiple = upload.array('gambar', 10);

// Middleware untuk menangani error dari multer (multi upload)
export const handleUploadError = (req, res, next) => {
  uploadMultiple(req, res, function (err) {
    if (err) {
      return res.status(400).json({ errors: err.message });
    }
    next();
  });
};
