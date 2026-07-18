import multer, { FileFilterCallback } from "multer";
import { Request } from "express";
import ApiError from "../utils/ApiError";

/**
 * Multer Configuration for File Uploads
 * Uses memory storage to keep files in buffer for direct upload to Cloudinary
 */

// Allowed image MIME types
const ALLOWED_MIME_TYPES = [
  "image/jpeg",
  "image/jpg",
  "image/png",
  "image/gif",
  "image/webp",
];

const MAX_FILE_SIZE = 2 * 1024 * 1024; // 2MB in bytes

const fileFilter = (
  _req: Request,
  file: Express.Multer.File,
  cb: FileFilterCallback,
): void => {
  if (ALLOWED_MIME_TYPES.includes(file.mimetype)) {
    cb(null, true);
  } else {
    cb(
      new ApiError(
        400,
        `Invalid file type. Only ${ALLOWED_MIME_TYPES.join(", ")} are allowed.`,
      ) as any,
    );
  }
};

const storage = multer.memoryStorage();

export const upload = multer({
  storage,
  fileFilter,
  limits: {
    fileSize: MAX_FILE_SIZE,
  },
});

export const handleMulterError = (err: any): ApiError => {
  if (err instanceof multer.MulterError) {
    if (err.code === "LIMIT_FILE_SIZE") {
      return ApiError.badRequest(
        `File too large. Maximum size is ${MAX_FILE_SIZE / (1024 * 1024)}MB`,
      );
    }
    if (err.code === "LIMIT_UNEXPECTED_FILE") {
      return ApiError.badRequest("Unexpected field name for file upload");
    }
    return ApiError.badRequest(`File upload error: ${err.message}`);
  }
  return err;
};
