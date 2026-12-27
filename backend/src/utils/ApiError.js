export class ApiError extends Error {
    constructor(statusCode, message) {
        super(message);
        this.statusCode = statusCode;
        this.isOperational = true; // This property can be used to distinguish between operational errors and programming errors
        Error.captureStackTrace(this, this.constructor);
    }
}