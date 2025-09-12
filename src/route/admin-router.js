import express from "express";
import broadcastController from "../controller/broadcast-controller.js";
import { authMiddleware, adminOnly } from "../middleware/auth-middleware.js";
import { handleUploadError } from '../validation/upload-validation.js';
import beritaController from '../controller/berita-controller.js';
import infoLayananController from '../controller/info-layanan-controller.js';
import { uploadMultiple } from "../validation/upload-validation.js";

const adminRouter = express.Router();
//adminRouter.use(authMiddleware);
adminRouter.use(adminOnly);

//Admin Api
adminRouter.post("/api/broadcast", broadcastController.send);
adminRouter.post("/api/berita", handleUploadError, beritaController.insert);
adminRouter.put("/api/berita/:id", handleUploadError, beritaController.update);
adminRouter.delete("/api/berita/:id",beritaController.remove);

//layanan
adminRouter.post("/api/info-layanan", handleUploadError, infoLayananController.insert);
adminRouter.put("/api/info-layanan/:id", handleUploadError, infoLayananController.update);
adminRouter.delete("/api/info-layanan/:id", infoLayananController.remove);

export { adminRouter };
