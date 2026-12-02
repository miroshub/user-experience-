const express = require("express");
const { optional } = require("../middleware/auth");

// logos and job images are public because an img tag cannot send a token but private files need the owner
function createFileRoutes(fileController, auth) {
    const router = express.Router();
    router.get("/api/files/:id", optional(auth), fileController.getFile);
    return router;
}

module.exports = createFileRoutes;
