import jwt from 'jsonwebtoken';
import { validate } from '../validation/validate.js';
import { loginPasienValidation } from '../validation/pasien-validation.js';
import { ResponseError } from '../error/response-error.js';
import { db } from '../setting/connection.js';
import { logger } from '../application/logging.js';

const JWT_SECRET = process.env.JWT_SECRET;

export const login = async (request) => {
  const loginRequest = validate(loginPasienValidation, request);
  const { no_rm, no_ktp } = loginRequest;

  logger.info(`🔐 Login attempt: no_rm=${no_rm}`);

  const sql = 'SELECT no_rm, no_ktp, nama FROM b_ms_pasien WHERE no_rm = ? LIMIT 1';
  logger.info(`🛠️  Executing query: ${sql.replace('?', `'${no_rm}'`)}`);

  const [rows] = await db.execute(sql, [no_rm]);
  const pasien = rows[0];

  if (!pasien) {
    logger.warn(`❌ No RM ${no_rm} not found`);
    throw new ResponseError(401, 'Nomor rekam medis atau KTP salah!!!');
  }

  if (no_ktp !== pasien.no_ktp) {
    logger.warn(`❌ No RM ${no_rm} - KTP mismatch`);
    throw new ResponseError(401, 'Nomor rekam medis atau KTP salah!!!');
  }

  if (!/^\d{16}$/.test(no_ktp)) {
  logger.warn(`❌ No RM ${no_rm} - KTP tidak valid: harus 16 digit`);
  throw new ResponseError(400, 'Nomor KTP tidak valid harus terdiri dari 16 digit angka!');
  }

  const token = jwt.sign({ no_rm: pasien.no_rm, nama: pasien.nama }, JWT_SECRET, {
    expiresIn: '1d'
  });

  logger.info(`✅ Login success: no_rm=${pasien.no_rm}, nama=${pasien.nama}`);

  return {
    nama: pasien.nama,
    no_rm: pasien.no_rm,
    token
  };
};


const get = async (username) => {
    username = validate(getPasienValidation, username);

    const user = await prismaClient.user.findUnique({
        where: {
            username: username
        },
        select: {
            username: true,
            name: true
        }
    });

    if (!user) {
        throw new ResponseError(404, "user is not found");
    }

    return user;
}

export default {
    login,
    get,
}