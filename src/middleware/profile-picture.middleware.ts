import multer from "multer";
import { MAX_BANNER_IMAGE_FILE_SIZE } from "../utils/constants";

export const uploadProfilePictureImage = multer({
  storage: multer.memoryStorage(),
  limits: { fieldSize: MAX_BANNER_IMAGE_FILE_SIZE },
  fileFilter: (_req, file, cb) => {
    if (!file.mimetype.startsWith("image/")) {
      cb(new Error("Only image upload is allowed"));
      return;
    }

    cb(null, true);
  },
});

export const uploadSingleProfilePictureImage = uploadProfilePictureImage.single(
  "profilePictureImage",
);
