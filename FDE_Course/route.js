const router = require("express").Router();
const {summarizeText} = require("./summarizeService")

router.post("/chat", summarizeText);

module.exports = router;