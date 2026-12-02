// how one kind of user swipes and every method must be overridden
class SwipeHandler {
    constructor() {
        if (new.target === SwipeHandler) throw new Error("SwipeHandler is an interface");
    }

    // whose swipe completes a match
    get otherSide() {
        throw new Error("otherSide not implemented");
    }

    // returns the new unsaved swipe
    async makeSwipe(user, job, body, now) {
        throw new Error("makeSwipe not implemented");
    }
}

module.exports = SwipeHandler;
