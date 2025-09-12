import pengaduanService from "../service/pengaduan-service.js";

const insert = async (req, res, next) => {
  try {
    const pasien = req.user;
    const body = req.body;   

    const result = await pengaduanService.insertPengaduan(pasien, body);

    res.status(200).json({ 
        message:"Pengaduan berhasil dikirim",
        data: result 
    });
  } catch (e) {
    next(e);
  }
};

export default {
  insert
};
