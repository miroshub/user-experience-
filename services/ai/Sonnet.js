const ClaudeModel = require("./ClaudeModel");

// claude sonnet stronger than haiku and costs more
class Sonnet extends ClaudeModel {
    constructor(client) {
        super(client, "claude-sonnet-5-5");
    }

    getName() {
        return "sonnet";
    }

    // if sonnet declines the server retries on a fallback model in the same call
    send(params) {
        return this.getClient().beta.messages.create({
            ...params,
            betas: ["server-side-fallback-2026-07-01"],
            fallbacks: "default"
        });
    }
}

module.exports = Sonnet;
