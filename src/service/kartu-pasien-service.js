import { validate } from '../validation/validate.js';
import { getKartuPasienValidation } from '../validation/pasien-validation.js';
import { ResponseError } from '../error/response-error.js';
import { db } from '../setting/connection.js';
import { logger } from '../application/logging.js';

export const get = async (pasien, noRM) => {
  console.log("👉 pasien:", pasien);
  console.log("👉 noRM param:", noRM);
  const no_rm = validate(getKartuPasienValidation, noRM);

  // Cek apakah pasien yang login sesuai dengan no_rm yang diminta
  if (pasien.no_rm !== no_rm) {
    logger.warn(`🚫 Pasien ${pasien.no_rm} mencoba akses data pasien lain: ${no_rm}`);
    throw new ResponseError(403, 'Access denied: Anda tidak punya hak untuk akses data pasien ini');
  }

  logger.info(`✅ Pasien ${pasien.no_rm} mengakses data kartu pasien: ${no_rm}`);

  // Query ke database
  const sql = `
    SELECT no_rm, nama, sex, tgl_lahir, alamat
    FROM b_ms_pasien 
    WHERE no_rm = ? 
    LIMIT 1
  `;

  // Log query dan param sebelum eksekusi
  logger.info(`Executing query: ${sql.trim()} dengan parameter: ${JSON.stringify([no_rm])}`);

  try {
    const [rows] = await db.execute(sql, [no_rm]);
    const kartuPasien = rows[0];

    if (!kartuPasien) {
      logger.warn(`⚠️ Data tidak ditemukan untuk no_rm: ${no_rm}`);
      throw new ResponseError(404, 'Kartu pasien tidak ditemukan');
    }

    // Hitung usia (umur)
    const today = new Date();
    const birthDate = new Date(kartuPasien.tgl_lahir);
    let age = today.getFullYear() - birthDate.getFullYear();
    const m = today.getMonth() - birthDate.getMonth();

    if (m < 0 || (m === 0 && today.getDate() < birthDate.getDate())) {
      age--;
    }

    logger.info(`✅ Berhasil mendapatkan data pasien: ${no_rm}`);
    // Jika ingin tetap ada debug juga bisa dibiarkan
    logger.debug(`📝 Query SQL: ${sql.trim()} PARAMS: ${JSON.stringify([no_rm])}`);

    return {
      no_rm: kartuPasien.no_rm,
      nama: kartuPasien.nama,
      jenisKelamin: kartuPasien.sex,
      umur: age,
      alamat: kartuPasien.alamat
    };
  } catch (err) {
    logger.error(`❌ Error saat mengambil data pasien: ${err.message}`);
    throw err;
  }
};

export default {
  get
};
