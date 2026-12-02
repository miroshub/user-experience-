// the ats score and up to five fixes best first from whatever rules it is given
class CvAdvisor {
    #rules;
    #maxTips;

    constructor(rules, maxTips) {
        this.#rules = rules;
        this.#maxTips = maxTips;
    }

    // the jobs and the word that names them
    advise(cv, context) {
        const score = cv.scoreAgainst(context.jobs);

        const tips = [];
        for (const rule of this.#rules) {
            for (const tip of rule.suggest(cv, context)) {
                // a fix is worth the points the cv would gain
                const gain = tip.fixed.scoreAgainst(context.jobs) - score;
                if (gain > 0) tips.push({ key: tip.key, text: tip.text, action: tip.action, gain });
            }
        }
        tips.sort((a, b) => b.gain - a.gain);
        const top = tips.slice(0, this.#maxTips);

        const potential = Math.min(100, score + top.reduce((sum, tip) => sum + tip.gain, 0));
        return { score, potential, tips: top };
    }
}

module.exports = CvAdvisor;
