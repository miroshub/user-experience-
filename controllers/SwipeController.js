const matchView = require("../views/matchView");
const jobView = require("../views/jobView");

class SwipeController {
    #swipeService;

    constructor(swipeService) {
        this.#swipeService = swipeService;
    }

    // swipe
    swipe = async (req, res) => {
        const result = await this.#swipeService.swipe(req.user, req.body);
        res.status(201).json(matchView.presentSwipeResult(result));
    };

    // undo the last swipe and return the job so the card shows again
    undo = async (req, res) => {
        const job = await this.#swipeService.undo(req.user);
        res.json(job ? jobView.presentJob(job) : { data: null });
    };
}

module.exports = SwipeController;
