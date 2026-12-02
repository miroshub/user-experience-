const view = require("../views/cvView");

class CvController {
    #cvService;

    constructor(cvService) {
        this.#cvService = cvService;
    }

    // get my cv
    get = async (req, res) => {
        res.json(view.presentCvCheck(await this.#cvService.check(req.user)));
    };

    // update parts of my cv
    update = async (req, res) => {
        res.json(view.presentCvCheck(await this.#cvService.updateSections(req.user, req.body)));
    };

    // apply a one click fix
    fix = async (req, res) => {
        res.json(view.presentCvCheck(await this.#cvService.applyFix(req.user, req.body)));
    };

    // upload a cv pdf
    uploadPdf = async (req, res) => {
        res.json(view.presentCvCheck(await this.#cvService.uploadPdf(req.user, req.file)));
    };

    // export the cv as a pdf
    exportPdf = async (req, res) => {
        const pdf = await this.#cvService.exportPdf(req.user);
        const name = `${req.user.getFullName().replace(/[^a-zA-Z0-9]+/g, "-")}-CV.pdf`;
        res.type("application/pdf");
        res.set("Content-Disposition", `${req.query.download ? "attachment" : "inline"}; filename="${name}"`);
        res.send(pdf);
    };
}

module.exports = CvController;
