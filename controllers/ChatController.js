const view = require("../views/messageView");

class ChatController {
    #chatService;

    constructor(chatService) {
        this.#chatService = chatService;
    }

    // get the messages of a match
    list = async (req, res) => {
        const messages = await this.#chatService.list(req.user, req.params.id);
        res.json(view.presentMessages(messages));
    };

    // send a message
    send = async (req, res) => {
        const message = await this.#chatService.send(req.user, req.params.id, req.body?.text);
        res.status(201).json(view.presentMessage(message));
    };

    // start a video call and return the link
    startCall = async (req, res) => {
        const link = await this.#chatService.startCall(req.user, req.params.id);
        res.json({ data: { link } });
    };
}

module.exports = ChatController;
