const CV = require("../domain/CV");
const AppError = require("../errors/AppError");

const FALLBACK_JOBS = 20; // a seeker with no saved jobs is checked against the newest open jobs
const SECTIONS = ["summary", "experience", "education", "skills"];

// builds scores fixes uploads and exports the cv while the rules live in the cv class
class CvService {
    #cvRepository;
    #userRepository;
    #jobRepository;
    #swipeRepository;
    #fileRepository;
    #advisor;
    #exporter;

    constructor(cvRepository, userRepository, jobRepository, swipeRepository, fileRepository, advisor, exporter) {
        this.#cvRepository = cvRepository;
        this.#userRepository = userRepository;
        this.#jobRepository = jobRepository;
        this.#swipeRepository = swipeRepository;
        this.#fileRepository = fileRepository;
        this.#advisor = advisor;
        this.#exporter = exporter;
    }

    // the cv and its ats check and a seeker with no cv gets an empty one
    async check(seeker) {
        const cv = await this.#load(seeker);
        const { jobs, jobWord } = await this.#jobsToCheck(seeker);
        const report = this.#advisor.advise(cv, { jobs, jobWord });
        // keep the stored score fresh without creating a cv just by opening the page
        if (cv.getCvId()) await this.#cvRepository.save(cv);
        return { cv, report, checkedAgainst: { count: jobs.length, jobWord } };
    }

    // saves one or more sections then checks again
    async updateSections(seeker, changes) {
        if (!changes || typeof changes !== "object" || Array.isArray(changes)) throw new AppError("Invalid data", 400);
        const keys = Object.keys(changes);
        if (keys.length === 0) throw new AppError("Nothing to save", 400);
        for (const key of keys) {
            if (!SECTIONS.includes(key)) throw new AppError(`"${key}" is not a part of the CV`, 400);
        }

        const cv = await this.#load(seeker);
        if ("summary" in changes) cv.setSummary(changes.summary);
        if ("experience" in changes) cv.setExperience(changes.experience);
        if ("education" in changes) cv.setEducation(changes.education);
        if ("skills" in changes) await this.#saveSkills(seeker, cv, changes.skills);

        await this.#cvRepository.save(cv);
        return this.check(seeker);
    }

    // the one click fixes that need no typing
    async applyFix(seeker, action) {
        const cv = await this.#load(seeker);
        const type = action && action.type;
        if (type === "addSkill") {
            if (typeof action.skill !== "string" || action.skill.trim() === "") throw new AppError("Which skill?", 400);
            await this.#saveSkills(seeker, cv, [...seeker.getSkills(), action.skill]);
        } else if (type === "shortenSummary") {
            if (!cv.isSummaryTooLong()) throw new AppError("Your About me is already short", 409);
            cv.setSummary(cv.shortenSummary());
        } else {
            throw new AppError("Unknown fix", 400);
        }
        await this.#cvRepository.save(cv);
        return this.check(seeker);
    }

    // an uploaded pdf kept as it is and private to the seeker
    async uploadPdf(seeker, file) {
        if (!file || file.mimetype !== "application/pdf") throw new AppError("Please attach your CV as a PDF", 400);
        const cv = await this.#load(seeker);
        const fileId = await this.#fileRepository.save({
            buffer: file.buffer,
            filename: file.originalname,
            contentType: file.mimetype,
            ownerId: seeker.getUserId(),
            isPublic: false
        });
        cv.setPdfFileId(fileId);
        await this.#cvRepository.save(cv);
        return this.check(seeker);
    }

    // export the cv as a pdf
    async exportPdf(seeker) {
        const cv = await this.#load(seeker);
        return cv.exportPdf(this.#exporter);
    }

    async #load(seeker) {
        if (seeker.getRole() !== "seeker") throw new AppError("Only job seekers have a CV", 403);
        const cv = await this.#cvRepository.findBySeeker(seeker);
        return cv || new CV({}, seeker);
    }

    // skills belong to the seeker so the cards and the cv always agree
    async #saveSkills(seeker, cv, skills) {
        seeker.setSkills(skills);
        await this.#userRepository.update(seeker);
        cv.setSkills(seeker.getSkills());
    }

    // the cv is compared with the jobs the seeker said interested to
    async #jobsToCheck(seeker) {
        const savedIds = await this.#swipeRepository.findInterestedJobIds(seeker.getUserId());
        if (savedIds.length > 0) {
            return { jobs: await this.#jobRepository.findManyByIds(savedIds), jobWord: "saved jobs" };
        }
        return { jobs: await this.#jobRepository.findLive({}, FALLBACK_JOBS), jobWord: "open jobs" };
    }
}

module.exports = CvService;
