// one ai provider and the chat only knows this so any provider can replace another
class AIModel {
    constructor() {
        if (new.target === AIModel) throw new Error("AIModel is an interface");
    }

    // short name shown in logs
    getName() {
        throw new Error("getName not implemented");
    }

    // takes the system text and the messages and returns the model answer as plain text
    async connect(prompt) {
        throw new Error("connect not implemented");
    }
}

module.exports = AIModel;
