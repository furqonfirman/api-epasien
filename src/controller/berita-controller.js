import beritaService from '../service/berita-service.js';
import { ResponseError } from '../error/response-error.js';

const insert = async (req, res, next) => {
  try {
    const data = req.body;

    if (!req.file || !req.file.filename) {
      throw new ResponseError(400, 'Gambar tidak boleh kosong');
    }

    const gambarFilename = req.file.filename;

    const berita = await beritaService.insertBerita(data, gambarFilename);

    res.status(200).json({
      message: 'Berita berhasil ditambahkan',
      data: berita
    });
  } catch (err) {
    next(err);
  }
};


const update = async (req, res, next) => {
  try {
    const fileName = req.file?.filename || null;
    const result = await beritaService.updateBerita(req.params.id, req.body, fileName);

    res.status(200).json({
      message: 'Berita berhasil diperbarui',
      data: result
    });
  } catch (e) {
    next(e);
  }
};

const get = async (req, res, next) => {
  try {
    const result = await beritaService.getBeritaById(req.params.id);

    res.status(200).json({
      message: 'Berita berhasil diambil',
      data: result
    });
  } catch (e) {
    next(e);
  }
};


const search = async (req, res, next) => {
  try {
    const request = {
      page: req.query.page,
      size: req.query.size,
      search: req.query.search
    };

    const result = await beritaService.searchBerita(request);
    res.status(200).json({
      message: 'Pencarian berita berhasil',
      data: result.data,
      paging: result.paging
    });
  } catch (e) {
    next(e);
  }
};

const remove = async (req, res, next) => {
  try {
    const { id } = req.params;

    const result = await beritaService.deleteBerita(id);

    res.status(200).json({
      message: 'Berita berhasil dihapus',
      data: result
    });
  } catch (e) {
    next(e);
  }
};


export default {
  insert,
  update,
  get,
  search,
  remove
};
