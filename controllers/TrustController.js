const view = require("../views/trustView");
const { userToJson } = require("../views/userView");

// trust centre support and your data
class TrustController {
    #trustService;
    #dataService;

    constructor(trustService, dataService) {
        this.#trustService = trustService;
        this.#dataService = dataService;
    }

    // get the trust centre
    overview = async (req, res) => {
        const overview = await this.#trustService.overview(req.user);
        res.json(view.presentOverview(req.user, overview));
    };

    // send a support ticket
    contactSupport = async (req, res) => {
        const ticket = await this.#trustService.contactSupport(req.user, req.body);
        res.status(201).json(view.presentTicket(ticket, this.#trustService.replyPromise));
    };

    // the numbers on the your data page
    dataSummary = async (req, res) => {
        res.json({ data: await this.#dataService.summary(req.user) });
    };

    // download all my data as one json file
    downloadData = async (req, res) => {
        const data = await this.#dataService.exportData(req.user, userToJson(req.user));
        res.set("Content-Disposition", 'attachment; filename="wuzzufny-my-data.json"');
        res.json(data);
    };

    // delete my account
    deleteAccount = async (req, res) => {
        await this.#dataService.deleteAccount(req.user, req.body.password);
        res.status(204).end();
    };
}

module.exports = TrustController;
