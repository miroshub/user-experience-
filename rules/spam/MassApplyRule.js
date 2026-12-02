const FlagRule = require("../../interfaces/FlagRule");

const LIMIT_PER_DAY = 50;

// one seeker has one cv so this counts today interested swipes
class MassApplyRule extends FlagRule {
    get reason() {
        return `Interested in ${LIMIT_PER_DAY}+ jobs today`;
    }

    isHit(user, data) {
        return data.interestedToday >= LIMIT_PER_DAY;
    }
}

module.exports = MassApplyRule;
