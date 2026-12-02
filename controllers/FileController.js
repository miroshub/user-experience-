class FileController {
    #fileService;

    constructor(fileService) {
        this.#fileService = fileService;
    }

    // get a file
    getFile = async (req, res) => {
        const { info, stream } = await this.#fileService.getFile(req.params.id, req.user);
        res.type(info.contentType);
        res.set("Content-Length", String(info.size));
        stream.pipe(res);
    };
}

module.exports = FileController;
