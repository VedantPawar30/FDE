const router = require("express").Router();
const {chatAssistant} = require("./chatService");

router.post("/chat", chatAssistant);

module.exports = router;