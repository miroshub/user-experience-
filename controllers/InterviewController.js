const view = require("../views/interviewView");

class InterviewController {
    #interviewService;

    constructor(interviewService) {
        this.#interviewService = interviewService;
    }

    // free times for an interview
    slots = async (req, res) => {
        const slots = await this.#interviewService.freeSlots(req.user, req.params.id);
        res.json(view.presentSlots(slots));
    };

    // book an interview
    book = async (req, res) => {
        const interview = await this.#interviewService.book(req.user, req.params.id, req.body);
        res.status(201).json(view.presentInterview(interview, "company"));
    };

    // send a test
    sendTest = async (req, res) => {
        const test = await this.#interviewService.sendTest(req.user, req.params.id, req.body);
        res.status(201).json(view.presentInterview(test, "company"));
    };

    // accept an interview
    accept = async (req, res) => {
        const interview = await this.#interviewService.accept(req.user, req.params.id);
        res.json(view.presentInterview(interview, "seeker"));
    };

    // ask for a new time
    askNewTime = async (req, res) => {
        const interview = await this.#interviewService.askNewTime(req.user, req.params.id, req.body);
        res.json(view.presentInterview(interview, "seeker"));
    };

    // suggest a new time
    reschedule = async (req, res) => {
        const interview = await this.#interviewService.reschedule(req.user, req.params.id, req.body);
        res.json(view.presentInterview(interview, "company"));
    };

    // start a test and return the questions and seconds left
    startTest = async (req, res) => {
        const test = await this.#interviewService.startTest(req.user, req.params.id);
        res.json(view.presentInterview(test, "seeker"));
    };

    // hand in test answers
    submitTest = async (req, res) => {
        const test = await this.#interviewService.submitTest(req.user, req.params.id, req.body);
        res.json(view.presentInterview(test, "seeker"));
    };
}

module.exports = InterviewController;
