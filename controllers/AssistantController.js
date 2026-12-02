const view = require("../views/assistantView");

class AssistantController {
    #assistantService;

    constructor(assistantService) {
        this.#assistantService = assistantService;
    }

    // get the ai chat
    open = async (req, res) => {
        res.json(view.presentAssistant(await this.#assistantService.open(req.user)));
    };

    // ask the ai helper
    ask = async (req, res) => {
        res.json(view.presentAssistant(await this.#assistantService.ask(req.user, req.body.text)));
    };

    // change the filters by hand
    setFilters = async (req, res) => {
        res.json(view.presentAssistant(await this.#assistantService.setFilters(req.user, req.body.filters)));
    };
}

module.exports = AssistantController;
