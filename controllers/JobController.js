const view = require("../views/jobView");

class JobController {
    #jobService;

    constructor(jobService) {
        this.#jobService = jobService;
    }

    // post a job
    create = async (req, res) => {
        const job = await this.#jobService.createJob(req.user, req.body);
        res.status(201).json(view.presentJob(job));
    };

    // list my jobs
    listMine = async (req, res) => {
        const jobs = await this.#jobService.listMine(req.user);
        res.json(view.presentJobs(jobs));
    };

    // get one job
    getOne = async (req, res) => {
        const job = await this.#jobService.getJob(req.params.id, req.user);
        res.json(view.presentJob(job));
    };

    // edit a job
    edit = async (req, res) => {
        const job = await this.#jobService.editJob(req.user, req.params.id, req.body);
        res.json(view.presentJob(job));
    };

    // pause a job
    pause = async (req, res) => {
        const job = await this.#jobService.pauseJob(req.user, req.params.id);
        res.json(view.presentJob(job));
    };

    // resume a job
    resume = async (req, res) => {
        const job = await this.#jobService.resumeJob(req.user, req.params.id);
        res.json(view.presentJob(job));
    };

    // close a job
    close = async (req, res) => {
        const job = await this.#jobService.closeJob(req.user, req.params.id);
        res.json(view.presentJob(job));
    };

    // upload a job image
    uploadImage = async (req, res) => {
        const job = await this.#jobService.uploadImage(req.user, req.params.id, req.file);
        res.json(view.presentJob(job));
    };
}

module.exports = JobController;
