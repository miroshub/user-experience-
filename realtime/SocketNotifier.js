const Notifier = require("../interfaces/Notifier");

// sends live events and stays silent until attach is called
class SocketNotifier extends Notifier {
    #io = null;

    attach(io) {
        this.#io = io;
    }

    toUsers(userIds, event, data) {
        if (!this.#io) return;
        this.#io.to(userIds.map(id => `user:${id}`)).emit(event, data);
    }

    // one emit to many rooms so nobody gets it twice
    toMatch(match, event, data) {
        if (!this.#io) return;
        this.#io.to([
            `match:${match.getMatchId()}`,
            `user:${match.getSeekerId()}`,
            `user:${match.getCompanyId()}`
        ]).emit(event, data);
    }
}

module.exports = SocketNotifier;
