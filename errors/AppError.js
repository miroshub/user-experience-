// services throw this with a message and a status and the error handler sends it as json
class AppError extends Error {
    constructor(message, status, code = null) {
        super(message);
        this.name = "AppError";
        this.status = status;
        this.code = code;
    }
}

module.exports = AppError;
