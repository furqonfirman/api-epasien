import admin from "firebase-admin";
import { createRequire } from "node:module";

const require = createRequire(import.meta.url);
const serviceAccount = require("../fcm-broadcast/test-ed67a-firebase-adminsdk-fbsvc-4f4fe1f47d.json");

admin.initializeApp({
  credential: admin.credential.cert(serviceAccount)
});

export default admin;
