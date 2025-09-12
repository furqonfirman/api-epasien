import { validate } from '../validation/validate.js';
import { getQRValidation } from '../validation/qrcode-validation.js';
import { ResponseError } from '../error/response-error.js';
import { db } from '../setting/connection.js';
import { logger } from '../application/logging.js';
import QRCode from 'qrcode';

export const generateQRCode = async (pasien, noRM) => {
  console.log("👉 pasien:", pasien);
  console.log("👉 noRM param:", noRM);

  const no_rm = validate(getQRValidation, noRM);

  if (pasien.no_rm !== no_rm) {
    logger.warn(`🚫 Pasien ${pasien.no_rm} mencoba akses QR pasien lain: ${no_rm}`);
    throw new ResponseError(403, 'Access denied: Anda tidak punya hak untuk akses QR pasien ini');
  }

  logger.info(`✅ Pasien ${pasien.no_rm} mengakses QR untuk no_rm: ${no_rm}`);

  const sql = `
    SELECT no_rm, nama, sex, tgl_lahir, alamat
    FROM b_ms_pasien 
    WHERE no_rm = ?
    LIMIT 1
  `;

  logger.info(`Executing query: ${sql.trim()} PARAMS: ${JSON.stringify([no_rm])}`);

  try {
    const [rows] = await db.execute(sql, [no_rm]);
    const pasienData = rows[0];

    if (!pasienData) {
      logger.warn(`⚠️ Data pasien tidak ditemukan untuk no_rm: ${no_rm}`);
      throw new ResponseError(404, 'Pasien tidak ditemukan');
    }

    // Generate QR code
    const qrContent = JSON.stringify({
      no_rm: pasienData.no_rm,
      nama: pasienData.nama
    });

    const qrCodeBase64 = await QRCode.toDataURL(qrContent);

    logger.info(`✅ QR code berhasil dibuat untuk pasien: ${no_rm}`);

    return {
      no_rm: pasienData.no_rm,
      nama: pasienData.nama,
      qr_code: qrCodeBase64
    };
  } catch (err) {
    logger.error(`❌ Gagal generate QR code: ${err.message}`);
    throw err;
  }
};

export default {
  generateQRCode
};
