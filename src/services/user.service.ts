import { uploadProfilePictureToCloudinary } from "../lib/cloudinary";
import {
  getProfileData,
  updateProfileData,
  updateProfilePicture,
} from "../repositories/user.repository";

import {
  UserProfile,
  DBUserProfileRow,
  DBUserProfileWithAvatarRow,
} from "../types/user.types";

export const updateUserProfile = async (
  profileData: UserProfile,
  userId: string,
): Promise<DBUserProfileRow> => {
  const updatedProfileData = await updateProfileData(profileData, userId);
  if (!updatedProfileData) throw new Error("User not found.");

  return updatedProfileData;
};

export const getUserProfile = async (
  userId: string,
): Promise<DBUserProfileWithAvatarRow> => {
  const profileData = await getProfileData(userId);
  if (!profileData) throw new Error("User not found.");

  return profileData;
};

export const updateUserProfilePicture = async (
  userId: string,
  file: Express.Multer.File | undefined,
): Promise<string> => {
  if (!file?.buffer) throw new Error("Image type is invalid.");

  const { secureUrl, publicId } = await uploadProfilePictureToCloudinary(
    file.buffer,
    { folder: "nodejs-capstone-project" },
  );

  if (!secureUrl || !publicId)
    throw new Error("Cloudinary secureUrl or publicId error.");

  const profilePicture = await updateProfilePicture(
    userId,
    secureUrl,
    publicId,
  );
  if (!profilePicture) throw new Error("Unable to update profile picture.");

  return profilePicture;
};
