// turns a cv into a file so the cv never depends on pdfkit
class CvExporter {
    constructor() {
        if (new.target === CvExporter) throw new Error("CvExporter is an interface");
    }

    // returns a buffer with the file
    async export(cv) {
        throw new Error("export not implemented");
    }
}

module.exports = CvExporter;
