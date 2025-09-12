import express from "express";
import kartuPasienController from "../controller/kartu-pasien-controller.js";
import beritaController from "../controller/berita-controller.js"
import qrcodeController from "../controller/qrcode-controller.js";
import pengaduanController from "../controller/pengaduan-controller.js";
import {authMiddleware} from "../middleware/auth-middleware.js";
import infoLayananController from '../controller/info-layanan-controller.js';

const userRouter = new express.Router();
userRouter.use(authMiddleware);

// User API
userRouter.get('/api/pasien/kartuPasien/:noRM', kartuPasienController.get);
// userRouter.get('/api/pasien/berita/:id', beritaController.get);
// userRouter.get('/api/pasien/berita', beritaController.search);
userRouter.get('/api/pasien/qrcode/:noRM', qrcodeController.get);
userRouter.post('/api/pasien/pengaduan', pengaduanController.insert);
// userRouter.get("/api/pasien/info-layanan/:id", infoLayananController.get);
// userRouter.get("/api/pasien/info-layanan", infoLayananController.search);

export {
    userRouter
}