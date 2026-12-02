const User = require("./User");
const Swipe = require("./Swipe");
const AppError = require("../errors/AppError");

class JobSeeker extends User {
    #headline;
    #city;
    #skills;

    constructor(data) {
        super({ ...data, role: "seeker" });
        this.#headline = data.headline || "";
        this.#city = data.city || "";
        this.#skills = Array.isArray(data.skills) ? [...data.skills] : [];
    }

    getHeadline() { return this.#headline; }
    setHeadline(value) {
        if (typeof value !== "string") throw new AppError("Headline must be text", 400);
        this.#headline = value.trim();
    }

    getCity() { return this.#city; }
    setCity(value) {
        if (typeof value !== "string") throw new AppError("City must be text", 400);
        this.#city = value.trim();
    }

    getSkills() { return [...this.#skills]; }
    setSkills(value) {
        if (!Array.isArray(value) || value.some(s => typeof s !== "string")) {
            throw new AppError("Skills must be a list of words", 400);
        }
        // trimmed with no blanks or duplicates
        const clean = [];
        for (const skill of value) {
            const s = skill.trim();
            if (s !== "" && !clean.includes(s)) clean.push(s);
        }
        this.#skills = clean;
    }

    // part of anonymise in user
    clearProfile() {
        this.#headline = "";
        this.#city = "";
        this.#skills = [];
    }

    getProfileFields() {
        return { headline: this.#headline, city: this.#city, skills: this.getSkills() };
    }

    getEditableFields() {
        return [...super.getEditableFields(), "headline", "city", "skills"];
    }

    // makes the swipe and the service saves it and checks for a match
    swipeOnJob(job, choice) {
        if (!job.isLive()) throw new AppError("This job is no longer open", 409);
        return new Swipe({
            seekerId: this.getUserId(),
            jobId: job.getJobId(),
            swipedBy: "seeker",
            isInterested: choice === true
        });
    }

    // only seekers have the ai helper so the method lives here
    askAssistant(chat, text) {
        if (chat.getSeekerId() !== this.getUserId()) throw new AppError("This is not your chat", 403);
        return chat.ask(text);
    }

    applyProfileChanges(changes) {
        super.applyProfileChanges(changes);
        if ("headline" in changes) this.setHeadline(changes.headline);
        if ("city" in changes) this.setCity(changes.city);
        if ("skills" in changes) this.setSkills(changes.skills);
    }
}

module.exports = JobSeeker;
