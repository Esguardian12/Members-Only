const { Router } = require("express");
const messageController = require("../controllers/messageController");

const messageRouter = Router();

messageRouter("/", messageController.homeGet);
messageRouter.get("/new-message", messageController.newMessageGet);
messageRouter.post("/new-message", messageController.newMessagePost);
messageRouter.post("/messages/:id/delete", messageController.deleteMessagePost);

module.exports = messageRouter;