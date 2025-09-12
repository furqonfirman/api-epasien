import express from "express";
import path from 'path';
import {publicRouter} from "../route/public-api.js";
import {errorMiddleware} from "../middleware/error-middleware.js";
import {userRouter} from "../route/api.js";
import { adminRouter } from "../route/admin-router.js";

export const web = express();
web.use(express.json());
web.use('/uploads/gambar', express.static(path.resolve('C:/uploads/gambar')));
web.use(publicRouter);
web.use(userRouter);
web.use(adminRouter);
web.use(errorMiddleware);
