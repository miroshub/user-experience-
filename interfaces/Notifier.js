// how services tell people something changed live so tests can pass a fake
class Notifier {
    constructor() {
        if (new.target === Notifier) throw new Error("Notifier is an interface");
    }

    // the event name
    toUsers(userIds, event, data) {
        throw new Error("toUsers not implemented");
    }

    // everyone looking at this match chat and its two members anywhere in the app
    toMatch(match, event, data) {
        throw new Error("toMatch not implemented");
    }
}

module.exports = Notifier;
