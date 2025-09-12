import admin from "../application/firebase.js";

const sendToAll = async (title, body) => {
  const message = {
    notification: { title, body },
    topic: "all"
  };

  return await admin.messaging().send(message);
};

export default {
  sendToAll
};