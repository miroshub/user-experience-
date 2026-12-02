// runs a list of rules and spam needs two hits while reviews need one
class FlagChecker {
    #rules;
    #minHits;

    constructor(rules, minHits) {
        this.#rules = rules;
        this.#minHits = minHits;
    }

    hitRules(user, data) {
        return this.#rules.filter(rule => rule.isHit(user, data));
    }

    countHits(user, data) {
        return this.hitRules(user, data).length;
    }

    check(user, data) {
        return this.countHits(user, data) >= this.#minHits;
    }

    // the result with the reasons so the swipe can store why it was flagged
    evaluate(user, data) {
        const reasons = this.hitRules(user, data).map(rule => rule.reason);
        return { flagged: reasons.length >= this.#minHits, reasons };
    }
}

module.exports = FlagChecker;
