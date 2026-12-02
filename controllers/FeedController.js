const view = require("../views/jobView");

class FeedController {
    #feedService;

    constructor(feedService) {
        this.#feedService = feedService;
    }

    // the job feed with filters
    jobs = async (req, res) => {
        const items = await this.#feedService.jobsForSeeker(req.user, req.query);
        res.json(view.presentJobCards(items));
    };

    // the candidate feed for one job
    candidates = async (req, res) => {
        const result = await this.#feedService.candidatesForJob(req.user, req.query);
        res.json(view.presentCandidates(result));
    };
}

module.exports = FeedController;
