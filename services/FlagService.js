const Flag = require("../domain/Flag");

// puts accounts on the moderator flag list for spam and reviews
class FlagService {
    #flagRepository;

    constructor(flagRepository) {
        this.#flagRepository = flagRepository;
    }

    // an open flag gets the new reasons and a dismissed one stays dismissed unless something new happened
    async raise(userId, source, reasons, now = new Date(), evidenceAt = now) {
        const latest = await this.#flagRepository.findLatest(userId, source);
        if (latest && latest.isOpen()) {
            latest.addReasons(reasons);
            return this.#flagRepository.save(latest);
        }
        if (latest && latest.getDismissedAt() && latest.getDismissedAt().getTime() >= evidenceAt.getTime()) {
            return null;
        }
        return this.#flagRepository.create(new Flag({ userId, source, reasons, createdAt: now }));
    }
}

module.exports = FlagService;
