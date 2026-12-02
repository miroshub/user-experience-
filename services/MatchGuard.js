const AppError = require("../errors/AppError");

// only the two people in a match can see or change it and strangers get not found
class MatchGuard {
    #matchRepository;

    constructor(matchRepository) {
        this.#matchRepository = matchRepository;
    }

    async load(user, matchId) {
        const match = await this.#matchRepository.findById(matchId);
        if (!match || !match.involves(user.getUserId())) throw new AppError("Match not found", 404);
        return match;
    }

    // the same check and the user must be on the given side
    async loadAs(user, matchId, side) {
        const match = await this.load(user, matchId);
        if (match.sideOf(user.getUserId()) !== side) {
            const who = side === "company" ? "the company" : "the candidate";
            throw new AppError(`Only ${who} can do this`, 403);
        }
        return match;
    }
}

module.exports = MatchGuard;
