import kartuPasienService from "../service/kartu-pasien-service.js";

const get = async (req, res, next) => {
  try {
    const pasien = req.user;
    const noRM = req.params.noRM;

    const result = await kartuPasienService.get(pasien, noRM);

    res.status(200).json({ data: result });
  } catch (e) {
    next(e);
  }
};


export default {
    get
}