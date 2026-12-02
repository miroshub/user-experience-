// one kind of cv fix and a new fix is one new class and one line in the container
class CvTipRule {
    constructor() {
        if (new.target === CvTipRule) throw new Error("CvTipRule is an interface");
    }

    // returns a list of tips each with a fixed copy of the cv to work out its points
    suggest(cv, context) {
        throw new Error("suggest not implemented");
    }
}

module.exports = CvTipRule;
