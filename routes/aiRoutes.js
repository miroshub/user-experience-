const express = require("express");
const { requireRole } = require("../middleware/auth");

// the ai key is only used on the server
function createAiRoutes(assistantController, auth) {
    const router = express.Router();
    const seeker = [auth, requireRole("seeker")];

    router.get("/api/ai/chat", seeker, assistantController.open);
    router.post("/api/ai/chat", seeker, assistantController.ask);
    router.patch("/api/ai/filters", seeker, assistantController.setFilters);
    return router;
}

module.exports = createAiRoutes;
