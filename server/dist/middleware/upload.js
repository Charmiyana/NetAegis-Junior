"use strict";
var __importDefault = (this && this.__importDefault) || function (mod) {
    return (mod && mod.__esModule) ? mod : { "default": mod };
};
Object.defineProperty(exports, "__esModule", { value: true });
exports.uploadAudio = exports.uploadImage = void 0;
const multer_1 = __importDefault(require("multer"));
const path_1 = __importDefault(require("path"));
const uuid_1 = require("uuid");
/* ------------------------------------------------------------------ */
/*  Storage                                                            */
/* ------------------------------------------------------------------ */
const storage = multer_1.default.diskStorage({
    destination(_req, _file, cb) {
        cb(null, path_1.default.join(process.cwd(), 'uploads'));
    },
    filename(_req, file, cb) {
        const ext = path_1.default.extname(file.originalname).toLowerCase();
        cb(null, `${(0, uuid_1.v4)()}${ext}`);
    },
});
/* ------------------------------------------------------------------ */
/*  Allowed MIME types                                                 */
/* ------------------------------------------------------------------ */
const IMAGE_MIMES = ['image/jpeg', 'image/png', 'image/gif', 'image/webp'];
const AUDIO_MIMES = ['audio/mpeg', 'audio/wav', 'audio/ogg', 'audio/webm'];
/* ------------------------------------------------------------------ */
/*  File filters                                                       */
/* ------------------------------------------------------------------ */
function imageFilter(_req, file, cb) {
    if (IMAGE_MIMES.includes(file.mimetype)) {
        cb(null, true);
    }
    else {
        cb(new Error('Only image files (jpg, png, gif, webp) are allowed.'));
    }
}
function audioFilter(_req, file, cb) {
    if (AUDIO_MIMES.includes(file.mimetype)) {
        cb(null, true);
    }
    else {
        cb(new Error('Only audio files (mp3, wav, ogg, webm) are allowed.'));
    }
}
/* ------------------------------------------------------------------ */
/*  Multer instances                                                   */
/* ------------------------------------------------------------------ */
/** Image upload – max 10 MB */
exports.uploadImage = (0, multer_1.default)({
    storage,
    fileFilter: imageFilter,
    limits: { fileSize: 10 * 1024 * 1024 },
});
/** Audio upload – max 25 MB */
exports.uploadAudio = (0, multer_1.default)({
    storage,
    fileFilter: audioFilter,
    limits: { fileSize: 25 * 1024 * 1024 },
});
exports.default = { uploadImage: exports.uploadImage, uploadAudio: exports.uploadAudio };
//# sourceMappingURL=upload.js.map