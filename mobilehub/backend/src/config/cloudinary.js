// Standard Cloudinary configuration setup
import { v2 as cloudinary } from "cloudinary";

if (process.env.CLOUDINARY_CLOUD_NAME) {
  cloudinary.config({
    cloud_name: process.env.CLOUDINARY_CLOUD_NAME,
    api_key: process.env.CLOUDINARY_API_KEY,
    api_secret: process.env.CLOUDINARY_API_SECRET,
  });
}

export const uploadToCloudinary = async (fileBuffer, folder = "mobilehub") => {
  // If credentials are missing, we fall back to a mock local URL simulation
  if (!process.env.CLOUDINARY_CLOUD_NAME) {
    console.log("Cloudinary not configured, returning mock simulation URL.");
    return {
      secure_url: "https://images.unsplash.com/photo-1511707171634-5f897ff02aa9?q=80&w=600&auto=format&fit=crop",
      public_id: "mock_" + Date.now()
    };
  }

  return new Promise((resolve, reject) => {
    cloudinary.uploader.upload_stream({ folder }, (error, result) => {
      if (error) return reject(error);
      resolve(result);
    }).end(fileBuffer);
  });
};

export default cloudinary;
