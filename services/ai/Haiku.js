const ClaudeModel = require("./ClaudeModel");

// claude haiku the fast and cheap model
class Haiku extends ClaudeModel {
    constructor(client) {
        super(client, "claude-haiku-5-5");
    }

    getName() {
        return "haiku";
    }
}

module.exports = Haiku;
