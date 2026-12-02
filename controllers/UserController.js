const view = require("../views/userView");

class UserController {
    #userService;

    constructor(userService) {
        this.#userService = userService;
    }

    // get my profile
    getMe = (req, res) => {
        res.json(view.presentUser(req.user));
    };

    // edit my profile
    updateMe = async (req, res) => {
        const user = await this.#userService.updateProfile(req.user, req.body);
        res.json(view.presentUser(user));
    };

    // upload an id to get verified
    verify = async (req, res) => {
        const user = await this.#userService.verifyIdentity(req.user, req.file);
        res.json(view.presentUser(user));
    };

    // upload a company logo
    uploadLogo = async (req, res) => {
        const user = await this.#userService.uploadLogo(req.user, req.file);
        res.json(view.presentUser(user));
    };
}

module.exports = UserController;
