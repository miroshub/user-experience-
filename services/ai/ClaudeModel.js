const AIModel = require("../../interfaces/AIModel");

// the shared part of haiku and sonnet and the sdk client is passed in so tests can fake it
class ClaudeModel extends AIModel {
    #client;
    #modelId;

    constructor(client, modelId) {
        super();
        if (new.target === ClaudeModel) throw new Error("Use Haiku or Sonnet");
        this.#client = client;
        this.#modelId = modelId;
    }

    async connect(prompt) {
        const response = await this.send({
            model: this.#modelId,
            max_tokens: 4096,
            // a short chat answer so low effort keeps it fast and cheap
            output_config: { effort: "low" },
            system: prompt.system,
            messages: prompt.messages.map(message => ({ role: message.role, content: message.text }))
        });
        if (response.stop_reason === "refusal") throw new Error("The model declined this request");

        return response.content
            .filter(block => block.type === "text")
            .map(block => block.text)
            .join("");
    }

    // sonnet overrides this to add the refusal fallback
    send(params) {
        return this.#client.messages.create(params);
    }

    getClient() {
        return this.#client;
    }
}

module.exports = ClaudeModel;
