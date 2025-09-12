import { validate } from '../validation/validate.js';
import { insertPengaduanValidation } from '../validation/pengaduan-validation.js';
import { ResponseError } from '../error/response-error.js';
import { db } from '../setting/connection.js';
import { logger } from '../application/logging.js';
import { v4 as uuidv4 } from 'uuid';

export const insertPengaduan = async (user, request) => {
  console.log("👉 User login:", user);
  console.log("👉 Data pengaduan:", request);

  const { no_rm, keluhan } = validate(insertPengaduanValidation, request);

  if (user.no_rm !== no_rm) {
    logger.warn(`🚫 User ${user.no_rm} mencoba membuat pengaduan untuk no_rm lain: ${no_rm}`);
    throw new ResponseError(403, 'Access denied: Anda tidak dapat mengirim pengaduan untuk pasien lain');
  }

  const id = uuidv4();

  const sql = `
    INSERT INTO epasien.pengaduan (id, no_rm, keluhan, created_at)
    VALUES (?, ?, ?, NOW())
  `;

  const params = [id, no_rm, keluhan];

  logger.info(`📥 Menyimpan pengaduan ke database: ${sql.trim()} PARAMS: ${JSON.stringify(params)}`);

  try {
    await db.execute(sql, params);

    logger.info(`✅ Pengaduan berhasil disimpan oleh no_rm: ${no_rm} | ID: ${id}`);

    return {
      pengaduan_id: id,
      no_rm: no_rm,
      keluhan:keluhan
    };
  } catch (err) {
    logger.error(`❌ Gagal menyimpan pengaduan: ${err.message}`);
    throw new ResponseError(500, 'Gagal menyimpan pengaduan');
  }
};

export default {
  insertPengaduan
};
