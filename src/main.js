import {web} from "./application/web.js";
import {logger} from "./application/logging.js";

web.listen(3001, () => {
    logger.info("App start");
});
// src/main.js
// import http from 'http';
// import { web } from './application/web.js';
// import { logger } from './application/logging.js';
// import { setupSocket } from './application/socket-io.js';

// const server = http.createServer(web);

// //Hubungkan WebSocket ke HTTP Server
// setupSocket(server);

// const PORT = 3001;
// server.listen(PORT, () => {
//   logger.info(`App started on port ${PORT}`);
// });
