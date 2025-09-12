import broadcastService from "../service/broadcast-service.js";

const send = async (req, res) => {
  try {
    const { title, body } = req.body;

    if (!title || !body) {
      return res.status(400).json({ error: "title & body wajib diisi" });
    }

    const response = await broadcastService.sendToAll(title, body);
    res.json({
      success: true,
      messageId: response
    });
  } catch (error) {
    console.error("Broadcast Error:", error);
    res.status(500).json({ error: error.message });
  }
};

export default { send };
