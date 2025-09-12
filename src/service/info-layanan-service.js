import { v4 as uuidv4 } from 'uuid';
import { db } from '../setting/connection.js';
import { logger } from '../application/logging.js';
import { validate } from '../validation/validate.js';
import {
  insertInfoLayananValidation,
  updateInfoLayananValidation,
  searchInfoLayananValidation
} from '../validation/info-layanan-validation.js';
import { ResponseError } from '../error/response-error.js';

const BASE_URL = '/uploads/gambar';

const insertMultipleGambar = async (infoLayananId, gambarFilenames = []) => {
  if (!gambarFilenames || gambarFilenames.length === 0) return;

  const sql = `
    INSERT INTO epasien.gambar_layanan (id, info_layanan_id, path_url, created_at)
    VALUES ?
  `;

  const values = gambarFilenames.map(filename => ([
    uuidv4(),
    infoLayananId,
    `${BASE_URL}/${filename}`,
    new Date()
  ]));

  try {
    await db.query(sql, [values]);
    logger.info(`📸 Menambahkan ${gambarFilenames.length} gambar untuk info_layanan_id: ${infoLayananId}`);
  } catch (err) {
    logger.error(`❌ Gagal menambahkan gambar info layanan: ${err.message}`);
    throw new ResponseError(500, 'Gagal menambahkan gambar info layanan');
  }
};

const insertInfoLayanan = async (data, gambarFilenames = []) => {
  const info = validate(insertInfoLayananValidation, data);
  const id = uuidv4();

  const sql = `
    INSERT INTO epasien.info_layanan (id, judul_layanan, deskripsi_layanan, kategori_layanan, created_at)
    VALUES (?, ?, ?, ?, NOW())
  `;
  const params = [
    id,
    info.judul_layanan,
    info.deskripsi_layanan,
    info.kategori_layanan
  ];

  logger.info('📝 Menambahkan info layanan baru');
  logger.debug(`SQL: ${sql.trim()} PARAMS: ${JSON.stringify(params)}`);

  try {
    await db.execute(sql, params);

    // 🔁 Insert gambar jika ada
    await insertMultipleGambar(id, gambarFilenames);

    return {
      id,
      ...info,
      gambar_urls: gambarFilenames.map(f => `${BASE_URL}/${f}`),
      tanggal_dibuat: new Date().toISOString()
    };
  } catch (err) {
    logger.error(`❌ Gagal menambahkan info layanan: ${err.message}`);
    throw new ResponseError(500, 'Gagal menambahkan info layanan');
  }
};

const updateInfoLayanan = async (id, data, gambarFilenames = []) => {
  const info = validate(updateInfoLayananValidation, data);

  const [rows] = await db.execute('SELECT id FROM epasien.info_layanan WHERE id = ?', [id]);
  if (rows.length === 0) {
    logger.warn(`⚠️ Info layanan dengan ID ${id} tidak ditemukan`);
    throw new ResponseError(404, 'Info layanan tidak ditemukan');
  }

  const sql = `
    UPDATE epasien.info_layanan
    SET judul_layanan = ?, deskripsi_layanan = ?, kategori_layanan = ?, updated_at = NOW()
    WHERE id = ?
  `;
  const params = [
    info.judul_layanan,
    info.deskripsi_layanan,
    info.kategori_layanan,
    id
  ];

  logger.info(`✏️ Memperbarui info layanan dengan ID: ${id}`);
  logger.debug(`SQL: ${sql.trim()} PARAMS: ${JSON.stringify(params)}`);

  try {
    await db.execute(sql, params);

    if (gambarFilenames.length > 0) {
      // ❗Hapus gambar lama terlebih dahulu
      await db.execute('DELETE FROM epasien.gambar_layanan WHERE info_layanan_id = ?', [id]);

      // ✅ Tambah gambar baru
      await insertMultipleGambar(id, gambarFilenames);
    }

    return {
      id,
      ...info,
      gambar_urls: gambarFilenames.map(f => `${BASE_URL}/${f}`),
      tanggal_diperbarui: new Date().toISOString()
    };
  } catch (err) {
    logger.error(`❌ Gagal memperbarui info layanan: ${err.message}`);
    throw new ResponseError(500, 'Gagal memperbarui info layanan');
  }
};

const getInfoLayananById = async (id) => {
  try {
    const sql = 'SELECT * FROM epasien.info_layanan WHERE id = ?';
    const [rows] = await db.execute(sql, [id]);

    if (rows.length === 0) {
      logger.warn(`⚠️ Info layanan dengan ID ${id} tidak ditemukan`);
      throw new ResponseError(404, 'Info layanan tidak ditemukan');
    }

    const info = rows[0];

    // Ambil gambar terkait
    const [gambarRows] = await db.execute(
      'SELECT path_url FROM epasien.gambar_layanan WHERE info_layanan_id = ?',
      [id]
    );

    const gambarUrls = gambarRows.map(row => row.path_url);

    return {
      id: info.id,
      judul_layanan: info.judul_layanan,
      deskripsi_layanan: info.deskripsi_layanan,
      kategori_layanan: info.kategori_layanan,
      gambar_urls: gambarUrls,
      tanggal_dibuat: info.created_at
    };
  } catch (err) {
    logger.error(`❌ Gagal mengambil info layanan: ${err.message}`);
    throw new ResponseError(500, 'Gagal mengambil data info layanan');
  }
};

const searchInfoLayanan = async (request) => {
  const validated = validate(searchInfoLayananValidation, request);

  const { page, size, search } = validated;
  const offset = (page - 1) * size;

  const params = [];
  let whereClause = 'WHERE 1=1';

  let isSearching = false;

  if (search && search.trim() !== '') {
    isSearching = true;

    whereClause += `
      AND (
        judul_layanan LIKE ? OR
        deskripsi_layanan LIKE ? OR
        kategori_layanan LIKE ?
      )
    `;
    const keyword = `%${search}%`;
    params.push(keyword, keyword, keyword);
  }

  const sqlData = `
    SELECT * FROM epasien.info_layanan
    ${whereClause}
    ORDER BY created_at DESC
    LIMIT ? OFFSET ?
  `;
  params.push(size, offset);

  const sqlCount = `
    SELECT COUNT(*) as total FROM epasien.info_layanan
    ${whereClause}
  `;

  try {
    const [dataRows] = await db.execute(sqlData, params);
    const [countRows] = await db.execute(sqlCount, params.slice(0, -2));

    // Jika sedang mencari (ada keyword) tapi tidak ada hasil, tampilkan error
    if (isSearching && dataRows.length === 0) {
      throw new ResponseError(404, `Kata kunci yang ada cari tidak ditemukan`);
    }

    // Ambil gambar untuk semua item
    for (const item of dataRows) {
      const [gambarRows] = await db.execute(
        'SELECT path_url FROM epasien.gambar_layanan WHERE info_layanan_id = ?',
        [item.id]
      );
      item.gambar_urls = gambarRows.map(g => g.path_url);
    }

    const totalItems = countRows[0]?.total || 0;
    const totalPages = Math.ceil(totalItems / size);

    return {
      data: dataRows,
      paging: {
        page,
        total_item: totalItems,
        total_page: totalPages
      }
    };
  } catch (err) {
    logger.error(`❌ Gagal mencari info layanan: ${err.message}`);

    // Jika error sudah berupa ResponseError, langsung lempar ulang
    if (err instanceof ResponseError) {
      throw err;
    }

    throw new ResponseError(500, 'Terjadi kesalahan saat pencarian info layanan');
  }
};

const deleteInfoLayanan = async (id) => {
  try {
    const sqlCheck = 'SELECT id FROM epasien.info_layanan WHERE id = ? LIMIT 1';
    const [rows] = await db.execute(sqlCheck, [id]);

    if (rows.length === 0) {
      logger.warn(`⚠️ Info layanan dengan ID ${id} tidak ditemukan`);
      throw new ResponseError(404, 'Info layanan tidak ditemukan');
    }

    // 🔥 Hapus gambar terkait
    await db.execute('DELETE FROM epasien.gambar_layanan WHERE info_layanan_id = ?', [id]);

    // 🗑️ Hapus info layanan
    await db.execute('DELETE FROM epasien.info_layanan WHERE id = ?', [id]);

    logger.info(`✅ Info layanan dan gambar terkait berhasil dihapus`);
    return { id };
  } catch (err) {
    logger.error(`❌ Gagal menghapus info layanan: ${err.message}`);
    throw err;
  }
};

export default {
  insertInfoLayanan,
  updateInfoLayanan,
  getInfoLayananById,
  searchInfoLayanan,
  deleteInfoLayanan
};
