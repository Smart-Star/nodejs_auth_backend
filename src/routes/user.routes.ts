import { Router, Request, Response, NextFunction } from "express";
import { isAuthenticated } from "../middleware/auth.middleware";
import { uploadSingleProfilePictureImage } from "../middleware/profile-picture.middleware";

import {
  getUserProfile,
  updateUserProfile,
  updateUserProfilePicture,
} from "../services/user.service";

import {
  profilePictureSchema,
  updateUserProfileSchema,
} from "../validation/user.schema";

export const userRouter = Router();
userRouter.use(isAuthenticated);

// update current user information
userRouter.patch(
  "/",
  async (req: Request, res: Response, next: NextFunction) => {
    const parsed = updateUserProfileSchema.safeParse(req.body);
    if (!parsed.success)
      return res.status(400).json({
        success: false,
        message: parsed.error.issues[0].message ?? "Invalid entries.",
      });

    try {
      const profileData = parsed.data;
      const userProfileData = await updateUserProfile(
        profileData,
        req.user!.userId,
      );

      res.status(200).json({
        success: true,
        message: "Profile updated successfully.",
        data: { userProfileData },
      });
    } catch (error) {
      next(error);
    }
  },
);

// get current user information
userRouter.get("/", async (req: Request, res: Response, next: NextFunction) => {
  try {
    const userProfileData = await getUserProfile(req.user!.userId);

    res.status(200).json({
      success: true,
      message: "Profile fetched successfully.",
      data: { userProfileData },
    });
  } catch (error) {
    next(error);
  }
});

// update profile picture
userRouter.patch(
  "/profile-picture",
  uploadSingleProfilePictureImage,
  async (req: Request, res: Response, next: NextFunction) => {
    const parsed = profilePictureSchema.safeParse(req.file);
    if (!parsed.success)
      return res.status(400).json({
        success: false,
        message: parsed.error.issues[0].message ?? "Image is required.",
      });

    try {
      const file = parsed.data;
      const profilePicture = await updateUserProfilePicture(
        req.user!.userId,
        file,
      );

      res.status(200).json({
        success: true,
        message: "Profile picture updated successfully.",
        data: { profilePicture },
      });
    } catch (error) {
      next(error);
    }
  },
);
