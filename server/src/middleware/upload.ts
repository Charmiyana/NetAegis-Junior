import multer, { FileFilterCallback } from 'multer';
import path from 'path';
import { v4 as uuidv4 } from 'uuid';
import { Request } from 'express';

/* ------------------------------------------------------------------ */
/*  Storage                                                            */
/* ------------------------------------------------------------------ */

const storage = multer.diskStorage({
  destination(_req: Request, _file: Express.Multer.File, cb: (error: Error | null, destination: string) => void) {
    cb(null, path.join(process.cwd(), 'uploads'));
  },
  filename(_req: Request, file: Express.Multer.File, cb: (error: Error | null, filename: string) => void) {
    const ext = path.extname(file.originalname).toLowerCase();
    cb(null, `${uuidv4()}${ext}`);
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

function imageFilter(_req: Request, file: Express.Multer.File, cb: FileFilterCallback): void {
  if (IMAGE_MIMES.includes(file.mimetype)) {
    cb(null, true);
  } else {
    cb(new Error('Only image files (jpg, png, gif, webp) are allowed.'));
  }
}

function audioFilter(_req: Request, file: Express.Multer.File, cb: FileFilterCallback): void {
  if (AUDIO_MIMES.includes(file.mimetype)) {
    cb(null, true);
  } else {
    cb(new Error('Only audio files (mp3, wav, ogg, webm) are allowed.'));
  }
}

/* ------------------------------------------------------------------ */
/*  Multer instances                                                   */
/* ------------------------------------------------------------------ */

/** Image upload – max 10 MB */
export const uploadImage = multer({
  storage,
  fileFilter: imageFilter,
  limits: { fileSize: 10 * 1024 * 1024 },
});

/** Audio upload – max 25 MB */
export const uploadAudio = multer({
  storage,
  fileFilter: audioFilter,
  limits: { fileSize: 25 * 1024 * 1024 },
});

export default { uploadImage, uploadAudio };
