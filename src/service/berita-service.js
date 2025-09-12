import fs from 'fs';
import { v4 as uuidv4 } from 'uuid';
import path from 'path';
import { validate } from '../validation/validate.js';
import { beritaValidation, updateBeritaValidation, searchBeritaValidation } from '../validation/berita-validation.js';
import { ResponseError } from '../error/response-error.js';
import { db } from '../setting/connection.js';
import { logger } from '../application/logging.js';


const UPLOAD_DIR = 'C:/uploads/gambar'; // folder lokal tempat simpan gambar
const BASE_URL = '/uploads/gambar'; // path statis untuk akses client, sesuaikan dengan route static server

const insertBerita = async (data, gambarFilename = null) => {
  const berita = validate(beritaValidation, data);
  
  // Generate UUID
  const id = uuidv4();

  const fullGambarPath = gambarFilename ? `${BASE_URL}/${gambarFilename}` : null;

  const sql = `
    INSERT INTO epasien.berita (id, judul, deskripsi, penulis, kategori, gambarUrl, created_at)
    VALUES (?, ?, ?, ?, ?, ?, NOW())
  `;

  const params = [
    id,
    berita.judul,
    berita.deskripsi,
    berita.penulis,
    berita.kategori || null,
    fullGambarPath
  ];

  logger.info('📝 Menambahkan berita baru');
  logger.debug(`SQL: ${sql.trim()} PARAMS: ${JSON.stringify(params)}`);

  try {
    await db.execute(sql, params);
    logger.info(`✅ Berita berhasil ditambahkan dengan UUID: ${id}`);

    return {
      id,
      ...berita,
      gambar_url: fullGambarPath,
      tanggal_dibuat: new Date().toISOString()
    };
  } catch (err) {
    logger.error(`❌ Gagal menambahkan berita: ${err.message}`);
    throw new ResponseError(500, 'Terjadi kesalahan saat menambahkan berita');
  }
};

const updateBerita = async (id, data, gambarFilename = null) => {
  const berita = validate(updateBeritaValidation, data);

  const [rows] = await db.execute('SELECT * FROM epasien.berita WHERE id = ?', [id]);
  if (rows.length === 0) {
    logger.warn(`⚠️ Berita dengan id ${id} tidak ditemukan`);
    throw new ResponseError(404, 'Berita tidak ditemukan');
  }

  const beritaLama = rows[0];
  const gambarLama = beritaLama.gambarUrl;

  let fullGambarPath = gambarLama;

  if (gambarFilename) {
    fullGambarPath = `${BASE_URL}/${gambarFilename}`;

    // Hapus file lama
    if (gambarLama) {
      const oldFilePath = path.join(UPLOAD_DIR, path.basename(gambarLama));
      if (fs.existsSync(oldFilePath)) {
        try {
          fs.unlinkSync(oldFilePath);
          logger.info(`🗑️ Gambar lama ${oldFilePath} berhasil dihapus`);
        } catch (err) {
          logger.warn(`⚠️ Gagal menghapus gambar lama: ${err.message}`);
        }
      }
    }
  }

  const sql = `
    UPDATE epasien.berita
    SET judul = ?, deskripsi = ?, penulis = ?, kategori = ?, gambarUrl = ?, updated_at = NOW()
    WHERE id = ?
  `;

  const params = [
    berita.judul,
    berita.deskripsi,
    berita.penulis,
    berita.kategori || null,
    fullGambarPath,
    id
  ];

  logger.info(`✏️ Memperbarui berita dengan id: ${id}`);
  logger.debug(`SQL: ${sql.trim()} PARAMS: ${JSON.stringify(params)}`);

  try {
    await db.execute(sql, params);
    logger.info(`✅ Berita dengan id ${id} berhasil diperbarui`);

    return {
      id,
      ...berita,
      gambar_url: fullGambarPath,
      tanggal_diperbarui: new Date().toISOString()
    };
  } catch (err) {
    logger.error(`❌ Gagal memperbarui berita: ${err.message}`);
    throw new ResponseError(500, 'Terjadi kesalahan saat memperbarui berita');
  }
};

const getBeritaById = async (id) => {
  const sql = 'SELECT * FROM epasien.berita WHERE id = ?';

  try {
    const [rows] = await db.execute(sql, [id]);

    // Jika tidak ditemukan
    if (rows.length === 0) {
      logger.warn(`⚠️ Berita dengan id ${id} tidak ditemukan`);
      throw new ResponseError(404, 'Berita tidak ditemukan');
    }

    const berita = rows[0];

    logger.info(`📄 Berita dengan id ${id} berhasil diambil`);

    return {
      id: berita.id,
      judul: berita.judul,
      deskripsi: berita.deskripsi,
      penulis: berita.penulis,
      kategori: berita.kategori,
      gambar_url: berita.gambarUrl,
      tanggal_dibuat: berita.created_at
    };
  } catch (err) {
    logger.error(`❌ Gagal mengambil berita dengan id ${id}: ${err.message}`);
    throw new ResponseError(500, 'Terjadi kesalahan saat mengambil data berita');
  }
};

const searchBerita = async (request) => {
  try {
    request = validate(searchBeritaValidation, request);

    const { page, size, search } = request;
    const offset = (page - 1) * size;

    const params = [];
    let whereClause = 'WHERE 1=1';

    if (search) {
      whereClause += `
        AND (
          judul LIKE ? OR
          deskripsi LIKE ?
        )
      `;
      const keyword = `%${search}%`;
      params.push(keyword, keyword);
    }

    const sqlData = `
      SELECT * FROM epasien.berita
      ${whereClause}
      ORDER BY created_at DESC
      LIMIT ? OFFSET ?
    `;
    params.push(size, offset);

    const sqlCount = `
      SELECT COUNT(*) as total FROM epasien.berita
      ${whereClause}
    `;

    const [dataRows] = await db.execute(sqlData, params);
    const [countRows] = await db.execute(sqlCount, params.slice(0, -2));

    if (dataRows.length === 0) {
      throw new ResponseError(404, 'Kata kunci yang Anda cari tidak ditemukan');
    }

    const totalItems = countRows[0]?.total || 0;
    const totalPages = Math.ceil(totalItems / size);

    logger.info(`📰 Ditemukan ${dataRows.length} berita pada halaman ${page} (keyword: ${search || 'semua'})`);

    return {
      data: dataRows,
      paging: {
        page,
        total_item: totalItems,
        total_page: totalPages
      }
    };
  } catch (err) {
    logger.error(`❌ Gagal mencari berita: ${err.message}`);
    if (err instanceof ResponseError) throw err;
    throw new ResponseError(500, 'Terjadi kesalahan saat mencari data berita');
  }
};

const deleteBerita = async (id) => {
  logger.info(`🗑️ Menghapus berita dengan ID: ${id}`);

  const sqlCheck = `SELECT id FROM epasien.berita WHERE id = ? LIMIT 1`;
  const sqlDelete = `DELETE FROM berita WHERE id = ?`;

  try {
    const [rows] = await db.execute(sqlCheck, [id]);

    if (rows.length === 0) {
      logger.warn(`⚠️ Berita dengan ID ${id} tidak ditemukan`);
      throw new ResponseError(404, 'Berita tidak ditemukan');
    }

    await db.execute(sqlDelete, [id]);

    logger.info(`✅ Berita dengan ID ${id} berhasil dihapus`);

    return {
      id
    };
  } catch (err) {
    logger.error(`❌ Gagal menghapus berita: ${err.message}`);
    throw err;
  }
};

export default {
  insertBerita,
  updateBerita,
  getBeritaById,
  searchBerita,
  deleteBerita
};
