import express from "express";
import pasienController from "../controller/auth-controller.js";
import healthController from "../controller/health-controller.js";
import adminController from "../controller/admin-controller.js";
import beritaController from "../controller/berita-controller.js"
import infoLayananController from '../controller/info-layanan-controller.js';

const publicRouter = new express.Router();

//pasien
publicRouter.post('/api/pasien/login', pasienController.login);
publicRouter.get('/api/ping', healthController.ping);
publicRouter.get("/api/pasien/info-layanan/:id", infoLayananController.get);
publicRouter.get("/api/pasien/info-layanan", infoLayananController.search);
publicRouter.get('/api/pasien/berita/:id', beritaController.get);
publicRouter.get('/api/pasien/berita', beritaController.search);


//admin
publicRouter.post('/api/admin/login', adminController.login);
export {
    publicRouter
}