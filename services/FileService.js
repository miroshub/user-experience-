const AppError = require("../errors/AppError");

class FileService {
    #fileRepository;

    constructor(fileRepository) {
        this.#fileRepository = fileRepository;
    }

    // public files are open to anyone and private files only to their owner
    async getFile(fileId, user) {
        const info = await this.#fileRepository.findInfo(fileId);
        // private files also say not found so nobody can guess which ids exist
        if (!info) throw new AppError("File not found", 404);
        if (!info.isPublic && (!user || info.ownerId !== user.getUserId())) throw new AppError("File not found", 404);
        return { info, stream: this.#fileRepository.openDownload(fileId) };
    }
}

module.exports = FileService;
