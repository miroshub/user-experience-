// the timed jobs in cairo time with daily nudges review reveals and flag checks and interview reminders every 10 minutes
class Scheduler {
    #cron;
    #matchService;
    #interviewService;
    #reviewService;
    #tasks = [];

    constructor(cron, matchService, interviewService, reviewService) {
        this.#cron = cron;
        this.#matchService = matchService;
        this.#interviewService = interviewService;
        this.#reviewService = reviewService;
    }

    start() {
        const options = { timezone: "Africa/Cairo" };
        this.#tasks.push(this.#cron.schedule("0 9 * * *", () => this.#daily(), options));
        this.#tasks.push(this.#cron.schedule("*/10 * * * *", () => this.#run("reminders", () => this.#interviewService.sendReminders()), options));
    }

    stop() {
        for (const task of this.#tasks) task.stop();
        this.#tasks = [];
    }

    // one after the other so the flag check sees the reviews just revealed
    async #daily() {
        await this.#run("nudges", () => this.#matchService.sendNudges());
        await this.#run("review reveal", () => this.#reviewService.revealExpired());
        await this.#run("review flags", () => this.#reviewService.checkFlags());
    }

    // a failed run is logged and tried again next time without crashing the server
    async #run(name, work) {
        try {
            const count = await work();
            if (count > 0) console.log(`[scheduler] ${name}: sent ${count}`);
        } catch (err) {
            console.error(`[scheduler] ${name} failed:`, err.message);
        }
    }
}

module.exports = Scheduler;
