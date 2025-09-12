import qrcodeService from "../service/qrcode-service.js";

const get = async (req, res, next) => {
  try {
    const pasien = req.user; // dari auth middleware
    const noRM = req.params.noRM; // parameter URL

    const result = await qrcodeService.generateQRCode(pasien, noRM);

    res.status(200).json({ data: result });
  } catch (e) {
    next(e);
  }
};

export default {
  get
};
