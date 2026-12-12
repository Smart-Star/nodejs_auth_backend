import { z } from "zod";
import { MAX_PROFILE_PICTURE_FILE_SIZE } from "../utils/constants";

export const updateUserProfileSchema = z.object({
  firstName: z
    .string()
    .trim()
    .min(1, "First name cannot be empty")
    .max(100)
    .optional(),
  lastName: z
    .string()
    .trim()
    .min(1, "Last name cannot be empty")
    .max(100)
    .optional(),
  phone: z
    .string()
    .trim()
    .min(7, "Phone number is too short")
    .max(30)
    .optional(),
  jobTitle: z.string().trim().max(120).optional(),
  about: z.string().trim().max(1000).optional(),
  gender: z
    .enum(["Male", "Female", "Other"], {
      message: "Gender must be Male, Female, or Other",
    })
    .optional(),
  country: z.string().trim().max(100).optional(),
  cityState: z.string().trim().max(120).optional(),
});

export const profilePictureSchema = z
  .custom<Express.Multer.File>((file) => !!file, "Image file is required.")
  .refine(
    (file) => file?.size <= MAX_PROFILE_PICTURE_FILE_SIZE,
    "File size must not exceed 5MB.",
  )
  .refine(
    (file) => file?.mimetype?.startsWith("image/"),
    "Only image files are allowed.",
  );
