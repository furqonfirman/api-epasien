import jwt from 'jsonwebtoken';
import { validate } from '../validation/validate.js';
import { loginAdminValidation } from '../validation/admin-validation.js';
import { ResponseError } from '../error/response-error.js';
import { db } from '../setting/connection.js';
import { logger } from '../application/logging.js';

const JWT_SECRET = process.env.JWT_SECRET;

export const login = async (request) => {
  const loginRequest = validate(loginAdminValidation, request);
  const { USER_NAME, PWD } = loginRequest;
  logger.info(`🔐 Login attempt: USER_NAME=${USER_NAME}`);

  // 1. Set collation_connection untuk sesi ini
  await db.execute(`SET collation_connection = 'latin1_swedish_ci'`);

  const sql = `
  SELECT PEGAWAI_ID, USER_NAME, NAMA,idunit
  FROM rssh_hcr.pegawai
  WHERE USER_NAME = CONVERT(? USING latin1) COLLATE latin1_swedish_ci
    AND PWD = PASSWORD(?)
  LIMIT 1
`;

  logger.info(`🛠️ Executing login query with USER_NAME and hidden password`);

  const [rows] = await db.execute(sql, [USER_NAME, PWD]);
  const user = rows[0];

  if (!user) {
    logger.warn(`❌ Login failed for USER_NAME=${USER_NAME}`);
    throw new ResponseError(401, 'username or password wrong!');
  }

  const token = jwt.sign({
      pegawai_id: user.PEGAWAI_ID,
      USER_NAME: user.USER_NAME,
      nama: user.NAMA,
    },
    JWT_SECRET,
    { expiresIn: '1d' }
  );

  logger.info(`✅ Login success: USER_NAME=${user.USER_NAME}`);

  return {
    pegawai_id: user.PEGAWAI_ID,
    USER_NAME: user.USER_NAME,
    nama: user.NAMA,
    token,
  };
};

export default { login };
