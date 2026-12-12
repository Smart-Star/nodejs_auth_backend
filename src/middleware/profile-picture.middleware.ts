import multer from "multer";
import { MAX_PROFILE_PICTURE_FILE_SIZE } from "../utils/constants";

export const uploadProfilePictureImage = multer({
  storage: multer.memoryStorage(),
  limits: { fileSize: MAX_PROFILE_PICTURE_FILE_SIZE },
  fileFilter: (_req, file, cb) => {
    if (!file.mimetype.startsWith("image/")) {
      cb(new Error("Only image upload is allowed"));
      return;
    }

    cb(null, true);
  },
});

export const uploadSingleProfilePictureImage =
  uploadProfilePictureImage.single("profile-picture");
