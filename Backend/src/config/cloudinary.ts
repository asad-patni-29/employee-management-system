import { v2 as cloudinary } from 'cloudinary';
import { config } from './env';

/**
 * Cloudinary Configuration
 * Configures cloudinary SDK with credentials from environment variables
 */

cloudinary.config({
  cloud_name: config.cloudinary.cloudName,
  api_key: config.cloudinary.apiKey,
  api_secret: config.cloudinary.apiSecret,
  secure: true, // Use HTTPS URLs
});

/**
 * Validate Cloudinary Configuration
 * Throws error if any required configuration is missing
 */
const validateCloudinaryConfig = (): void => {
  const { cloudName, apiKey, apiSecret } = config.cloudinary;

  if (!cloudName || !apiKey || !apiSecret) {
    throw new Error(
      'Cloudinary configuration is incomplete. Please set CLOUDINARY_CLOUD_NAME, CLOUDINARY_API_KEY, and CLOUDINARY_API_SECRET in environment variables.'
    );
  }
};

// Validate on module load
validateCloudinaryConfig();

export default cloudinary;
