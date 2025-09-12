import jwt from 'jsonwebtoken';

const JWT_SECRET = process.env.JWT_SECRET;

export const authMiddleware = (req, res, next) => {
  try {
    const authHeader = req.get('Authorization');

    if (!authHeader || !authHeader.startsWith('Bearer ')) {
      return res.status(401).json({ errors: 'Unauthorized - Token tidak valid silahkan login ulang' });
    }

    const token = authHeader.split(' ')[1];

    // Verifikasi token JWT
    const decoded = jwt.verify(token, JWT_SECRET);

    req.user = decoded;

    next();
  } catch (error) {
    console.error('Auth middleware error:', error.message);
    return res.status(401).json({ errors: 'Unauthorized - Token tidak valid silahkan login ulang' });
  }
};

export const adminOnly = (req, res, next) => {
  //access list user
  const allowedAdminIds = [1296, 320];

  if (!req.user || !allowedAdminIds.includes(Number(req.user.pegawai_id))) {
    return res.status(403).json({ errors: 'Akses ditolak - Hanya pegawai tertentu yang diizinkan' });
  } 
  next();
};
