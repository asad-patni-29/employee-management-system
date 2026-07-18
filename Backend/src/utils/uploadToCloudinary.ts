import cloudinary from "../config/cloudinary";
import { UploadApiResponse, UploadApiErrorResponse } from "cloudinary";
import ApiError from "./ApiError";

export const uploadToCloudinary = async (
  buffer: Buffer,
  folder: string = "ems/employees",
): Promise<{ url: string; publicId: string }> => {
  return new Promise((resolve, reject) => {
    const uploadStream = cloudinary.uploader.upload_stream(
      {
        folder,
        resource_type: "image",
        transformation: [
          { width: 500, height: 500, crop: "limit" }, // Limit max dimensions
          { quality: "auto" }, // Auto quality optimization
          { fetch_format: "auto" }, // Auto format (WebP for browsers that support it)
        ],
      },
      (
        error: UploadApiErrorResponse | undefined,
        result: UploadApiResponse | undefined,
      ) => {
        if (error) {
          reject(
            ApiError.internal(`Cloudinary upload failed: ${error.message}`),
          );
        } else if (result) {
          resolve({
            url: result.secure_url,
            publicId: result.public_id,
          });
        } else {
          reject(ApiError.internal("Cloudinary upload failed: No result"));
        }
      },
    );

    uploadStream.end(buffer);
  });
};

export const deleteFromCloudinary = async (publicId: string): Promise<void> => {
  try {
    const result = await cloudinary.uploader.destroy(publicId);

    if (result.result !== "ok" && result.result !== "not found") {
      throw ApiError.internal(
        `Failed to delete image from Cloudinary: ${result.result}`,
      );
    }
  } catch (error) {
    if (error instanceof Error) {
      throw ApiError.internal(`Cloudinary deletion error: ${error.message}`);
    }
    throw error;
  }
};

export const extractPublicIdFromUrl = (url: string): string | null => {
  try {
    const matches = url.match(/\/upload\/(?:v\d+\/)?(.+)\.[^.]+$/);
    return matches ? matches[1] : null;
  } catch {
    return null;
  }
};
