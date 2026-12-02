const view = require("../views/matchView");

class MatchController {
    #matchService;

    constructor(matchService) {
        this.#matchService = matchService;
    }

    // list my matches
    list = async (req, res) => {
        const items = await this.#matchService.listForUser(req.user);
        res.json(view.presentMatches(items, req.user));
    };

    // get one match
    getOne = async (req, res) => {
        const detail = await this.#matchService.getOne(req.user, req.params.id);
        res.json(view.presentMatchDetail(detail));
    };

    // move the status to offer or hired
    moveStatus = async (req, res) => {
        const match = await this.#matchService.moveStatus(req.user, req.params.id, req.body?.status);
        res.json(view.presentMatch(match));
    };

    // close a match with a reason
    close = async (req, res) => {
        const match = await this.#matchService.close(req.user, req.params.id, req.body?.reason);
        res.json(view.presentMatch(match));
    };
}

module.exports = MatchController;
