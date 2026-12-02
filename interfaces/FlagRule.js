// one rule that can flag an account and every method must be overridden
class FlagRule {
    constructor() {
        if (new.target === FlagRule) throw new Error("FlagRule is an interface");
    }

    // short text the moderators see
    get reason() {
        throw new Error("reason not implemented");
    }

    isHit(user, data) {
        throw new Error("isHit not implemented");
    }
}

module.exports = FlagRule;
