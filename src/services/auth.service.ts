import {
  createUser,
  getProfileData,
  findUserByEmail,
  createGoogleUser,
  updateProfileData,
  linkGoogleIdToUser,
  findUserByGoogleId,
  findUserByResetToken,
  updateResetTokenByEmail,
  findUserByEmailWithPassword,
  updateUserPasswordAndClearToken,
} from "../repositories/user.repository";

import bcrypt from "bcryptjs";
import crypto from "node:crypto";
import { signAccessToken } from "../lib/jwt";
import { BCRYPT_SALT_NUMBER } from "../utils/constants";
import { DBUserProfileRow, User, UserProfile } from "../types/user.types";
import { getGoogleAuthUrl, getGoogleUserFromAuthCode } from "../lib/google";

export const registerUser = async (
  email: string,
  password: string,
): Promise<void> => {
  const normalizeEmail = email.toLowerCase().trim();

  //  check if user already exists
  const existingUser = await findUserByEmail(normalizeEmail);
  if (existingUser) throw new Error("Email already exists.");

  const passwordHash = await bcrypt.hash(password, BCRYPT_SALT_NUMBER);
  await createUser(normalizeEmail, passwordHash);
};

export const loginUser = async (
  email: string,
  password: string,
): Promise<{ accessToken: string }> => {
  const normalizeEmail = email.toLowerCase().trim();

  // check if user exists in db
  const user = await findUserByEmailWithPassword(normalizeEmail);
  if (!user?.password_hash) throw new Error("Invalid email or password.");

  // compare password to db password hash
  const isPasswordValid = await bcrypt.compare(password, user?.password_hash);
  if (!isPasswordValid) throw new Error("Invalid email or password.");

  const accessToken = signAccessToken({
    userId: user?.id,
    email: user?.email,
    role: user?.role,
  });

  return { accessToken };
};

export const forgotUserPassword = async (email: string): Promise<string> => {
  const normalizeEmail = email.toLowerCase().trim();

  //  check if user already exists
  const existingUser = await findUserByEmail(normalizeEmail);
  if (!existingUser) throw new Error("User with this email does not exist.");

  // create token with node js crypto
  const rawToken = crypto.randomBytes(32).toString("hex");
  const expiry = new Date(Date.now() + 15 * 60 * 1000); // expires after 15 mins
  const hashedToken = crypto
    .createHash("sha256")
    .update(rawToken)
    .digest("hex");

  await updateResetTokenByEmail(normalizeEmail, hashedToken, expiry);

  return rawToken;
};

export const resetUserPassword = async (
  email: string,
  rawToken: string,
  newPassword: string,
): Promise<void> => {
  const normalizeEmail = email.toLowerCase().trim();

  // fetch user token data from db
  const user = await findUserByResetToken(normalizeEmail);
  if (!user || !user.reset_token || !user.reset_token_expiry)
    throw new Error("Invalid or expired password reset token.");

  // hash incoming raw token to match database record
  const hashedToken = crypto
    .createHash("sha256")
    .update(rawToken)
    .digest("hex");

  // verify token match
  if (user.reset_token !== hashedToken)
    throw new Error("Invalid or expired password reset token.");

  // verify expiration date
  if (new Date() > new Date(user.reset_token_expiry))
    throw new Error("Password reset token has expired.");

  // hash new password
  const passwordHash = await bcrypt.hash(newPassword, BCRYPT_SALT_NUMBER);
  await updateUserPasswordAndClearToken(normalizeEmail, passwordHash);
};

// google auth
export const startGoogleLogin = (): string => {
  return getGoogleAuthUrl();
};

const createAccessTokenForUser = (user: User): string => {
  return signAccessToken({
    userId: user.id,
    email: user.email,
    role: user.role,
  });
};

export const loginWithGoogle = async (
  code: string,
): Promise<{ accessToken: string }> => {
  const googleProfile = await getGoogleUserFromAuthCode(code);

  let user = await findUserByGoogleId(googleProfile.googleId);

  if (!user) {
    user = await findUserByEmail(googleProfile.email);

    if (user) {
      // link google account to the existing email
      user = await linkGoogleIdToUser(user.id, googleProfile.googleId);
    } else {
      // first time login -> create user in db
      user = await createGoogleUser(
        googleProfile.email,
        googleProfile.googleId,
      );
    }
  }

  const accessToken = createAccessTokenForUser(user);
  return { accessToken };
};
