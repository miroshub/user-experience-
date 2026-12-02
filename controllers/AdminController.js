const view = require("../views/adminView");

// the admin dashboard and the service checks the admin role
class AdminController {
    #adminService;

    constructor(adminService) {
        this.#adminService = adminService;
    }

    // list the flags
    flags = async (req, res) => {
        res.json(view.presentFlags(await this.#adminService.flags(req.user)));
    };

    // dismiss a flag
    dismissFlag = async (req, res) => {
        res.json(view.presentFlag(await this.#adminService.dismissFlag(req.user, req.params.id)));
    };

    // warn a user
    warn = async (req, res) => {
        const warning = await this.#adminService.warn(req.user, req.params.id, req.body);
        res.status(201).json(view.presentWarning(warning));
    };

    // suspend a user
    suspend = async (req, res) => {
        const user = await this.#adminService.suspend(req.user, req.params.id);
        res.json(view.presentUsers([user]));
    };

    // list the warnings
    warnings = async (req, res) => {
        res.json(view.presentWarnings(await this.#adminService.warnings(req.user)));
    };

    // mark a warning as fixed
    markFixed = async (req, res) => {
        res.json(view.presentWarning(await this.#adminService.markWarningFixed(req.user, req.params.id)));
    };

    // search users
    users = async (req, res) => {
        res.json(view.presentUsers(await this.#adminService.users(req.user, req.query.q || "")));
    };

    // list disputed reviews
    disputes = async (req, res) => {
        res.json(view.presentDisputes(await this.#adminService.disputedReviews(req.user)));
    };

    // keep or remove a review
    moderate = async (req, res) => {
        await this.#adminService.moderateReview(req.user, req.params.id, req.body.decision);
        res.status(204).end();
    };

    // list support tickets
    inbox = async (req, res) => {
        res.json(view.presentInbox(await this.#adminService.inbox(req.user)));
    };

    // reply to a ticket
    reply = async (req, res) => {
        res.json(view.presentTicket(await this.#adminService.replyTicket(req.user, req.params.id, req.body.text)));
    };

    // close a ticket
    close = async (req, res) => {
        res.json(view.presentTicket(await this.#adminService.closeTicket(req.user, req.params.id)));
    };
}

module.exports = AdminController;
