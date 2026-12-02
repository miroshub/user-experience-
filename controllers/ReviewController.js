const view = require("../views/reviewView");

class ReviewController {
    #reviewService;

    constructor(reviewService) {
        this.#reviewService = reviewService;
    }

    // get the reviews of a match
    forMatch = async (req, res) => {
        const result = await this.#reviewService.forMatch(req.user, req.params.id);
        res.json(view.presentMatchReviews(result));
    };

    // leave a review
    submit = async (req, res) => {
        const review = await this.#reviewService.submit(req.user, req.params.id, req.body);
        res.status(201).json(view.presentReview(review));
    };

    // reply to a review
    reply = async (req, res) => {
        const review = await this.#reviewService.reply(req.user, req.params.id, req.body.text);
        res.json(view.presentReview(review));
    };

    // dispute a review
    dispute = async (req, res) => {
        const review = await this.#reviewService.dispute(req.user, req.params.id);
        res.json(view.presentReview(review));
    };

    // get the reviews about a user
    aboutUser = async (req, res) => {
        const result = await this.#reviewService.aboutUser(req.params.id);
        res.json(view.presentProfileReviews(result));
    };
}

module.exports = ReviewController;
