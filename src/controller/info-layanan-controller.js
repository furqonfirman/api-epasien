import infoLayananService from '../service/info-layanan-service.js';
import { ResponseError } from '../error/response-error.js';

// ✅ Insert Info Layanan (dengan debug)
const insert = async (req, res, next) => {
  try {
    console.log("=== [DEBUG] Mulai insert info layanan ===");

    // 🔍 1. Cek content-type
    console.log("[DEBUG] Content-Type:", req.headers['content-type']);

    // 🔍 2. Log semua body yg diterima
    console.log("[DEBUG] req.body:", req.body);

    // 🔍 3. Log file yg diterima multer
    console.log("[DEBUG] req.files:", req.files);

    // 4. Validasi file upload
    if (!req.files || req.files.length === 0) {
      console.error("[DEBUG] Tidak ada file yang diupload!");
      throw new ResponseError(400, "Minimal 1 gambar harus diupload");
    }

    // 5. Ambil nama file
    const gambarFilenames = req.files.map(file => {
      console.log("[DEBUG] File tersimpan:", {
        originalname: file.originalname,
        filename: file.filename,
        path: file.path,
        size: file.size
      });
      return file.filename;
    });

    // 6. Simpan ke service
    console.log("[DEBUG] Kirim ke service dengan data:", {
      body: req.body,
      gambarFilenames
    });

    const layanan = await infoLayananService.insertInfoLayanan(req.body, gambarFilenames);

    // 7. Berhasil
    console.log("[DEBUG] Insert berhasil:", layanan);

    res.status(200).json({
      message: "Layanan berhasil ditambahkan",
      data: layanan
    });

  } catch (err) {
    console.error("[DEBUG] Terjadi error di insert:", err);
    next(err);
  }
};


// ✅ Update Info Layanan
const update = async (req, res, next) => {
  try {
    const data = req.body;
    const id = req.params.id;

    // Gambar optional saat update
    const gambarFilenames = req.files?.map(file => file.filename) || [];

    const result = await infoLayananService.updateInfoLayanan(id, data, gambarFilenames);

    res.status(200).json({
      message: 'Layanan berhasil diperbarui',
      data: result
    });
  } catch (err) {
    next(err);
  }
};

// ✅ Get Info Layanan by ID
const get = async (req, res, next) => {
  try {
    const id = req.params.id;

    const result = await infoLayananService.getInfoLayananById(id);

    res.status(200).json({
      message: 'Layanan berhasil diambil',
      data: result
    });
  } catch (err) {
    next(err);
  }
};

// ✅ Search / List Info Layanan
const search = async (req, res, next) => {
  try {
    const request = {
      page: req.query.page,
      size: req.query.size,
      search: req.query.search
    };

    const result = await infoLayananService.searchInfoLayanan(request);

    res.status(200).json({
      message: 'Pencarian info layanan berhasil',
      data: result.data,
      paging: result.paging
    });
  } catch (err) {
    next(err);
  }
};

// ✅ Delete Info Layanan
const remove = async (req, res, next) => {
  try {
    const id = req.params.id;

    const result = await infoLayananService.deleteInfoLayanan(id);

    res.status(200).json({
      message: 'Layanan berhasil dihapus',
      data: result
    });
  } catch (err) {
    next(err);
  }
};

export default {
  insert,
  update,
  get,
  search,
  remove
};
