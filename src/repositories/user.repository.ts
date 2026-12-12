import {
  User,
  DBUserRow,
  UserProfile,
  DBUserProfileRow,
  DBUserResetTokenRow,
  DBProfilePictureRow,
  DBUserWithPasswordRow,
  DBUserProfileWithAvatarRow,
} from "../types/user.types";

import { pool } from "../lib/db";

export const findUserByEmail = async (email: string): Promise<User | null> => {
  const result = await pool.query<DBUserRow>(
    `SELECT id, email, role, created_at FROM users WHERE email = $1`,
    [email],
  );

  return result.rows[0] ?? null;
};

export const createUser = async (
  email: string,
  passwordHash: string,
): Promise<User | null> => {
  const result = await pool.query<DBUserWithPasswordRow>(
    `INSERT INTO users (email, password_hash)
    VALUES ($1, $2)
    RETURNING id, email, role, created_at`,
    [email, passwordHash],
  );

  return result.rows[0] ?? null;
};

export const findUserByEmailWithPassword = async (
  email: string,
): Promise<DBUserWithPasswordRow | null> => {
  const result = await pool.query<DBUserWithPasswordRow>(
    `SELECT id, email, password_hash, role, created_at
    FROM users WHERE email = $1`,
    [email],
  );

  return result.rows[0] ?? null;
};

export const updateResetTokenByEmail = async (
  email: string,
  resetToken: string,
  expiry: Date,
): Promise<DBUserResetTokenRow | null> => {
  const result = await pool.query<DBUserResetTokenRow>(
    `UPDATE users
    SET reset_token = $1, reset_token_expiry = $2, updated_at = NOW()
    WHERE email = $3
    RETURNING id, email, reset_token, reset_token_expiry, updated_at`,
    [resetToken, expiry, email],
  );

  return result.rows[0] ?? null;
};

export const findUserByResetToken = async (
  email: string,
): Promise<DBUserResetTokenRow | null> => {
  const result = await pool.query<DBUserResetTokenRow>(
    `SELECT id, email, reset_token, reset_token_expiry, updated_at
    FROM users WHERE email = $1`,
    [email],
  );

  return result.rows[0] ?? null;
};

export const updateUserPasswordAndClearToken = async (
  email: string,
  passwordHash: string,
): Promise<User | null> => {
  const result = await pool.query<DBUserRow>(
    `UPDATE users 
    SET password_hash = $1, reset_token = NULL, reset_token_expiry = NULL, updated_at = NOW() 
    WHERE email = $2 
    RETURNING id, email, role, created_at`,
    [passwordHash, email],
  );

  return result.rows[0] ?? null;
};

export const findUserByGoogleId = async (
  googleId: string,
): Promise<User | null> => {
  const result = await pool.query<DBUserRow>(
    `SELECT id, email, role, created_at
    FROM users WHERE google_id = $1`,
    [googleId],
  );

  return result.rows[0] ?? null;
};

export const linkGoogleIdToUser = async (
  userId: string,
  googleId: string,
): Promise<User> => {
  const result = await pool.query<DBUserRow>(
    `UPDATE users
    SET google_id = $1, updated_at = NOW()
    WHERE id = $2
    RETURNING id, email, role, google_id, updated_at`,
    [googleId, userId],
  );

  return result.rows[0];
};

export const createGoogleUser = async (
  email: string,
  googleId: string,
): Promise<User> => {
  const result = await pool.query<DBUserRow>(
    `INSERT into users (email, google_id)
    VALUES ($1, $2)
    RETURNING id, email, role, google_id, created_at`,
    [email, googleId],
  );

  return result.rows[0];
};

export const updateProfileData = async (
  profileData: UserProfile,
  userId: string,
): Promise<DBUserProfileRow | undefined> => {
  const {
    firstName,
    lastName,
    phone,
    jobTitle,
    about,
    gender,
    country,
    cityState,
  } = profileData;

  const toNullable = (value?: string): string | null =>
    value === undefined || value === "" ? null : value;

  const result = await pool.query<DBUserProfileRow>(
    `UPDATE users
    SET
      first_name = COALESCE($1, first_name),
      last_name  = COALESCE($2, last_name),
      phone      = COALESCE($3, phone),
      job_title  = COALESCE($4, job_title),
      about      = COALESCE($5, about),
      gender     = COALESCE($6, gender),
      country    = COALESCE($7, country),
      city_state = COALESCE($8, city_state),
      updated_at = NOW()
    WHERE id = $9
    RETURNING email, first_name, last_name, phone, job_title, about, gender, country, city_state, created_at, updated_at`,
    [
      toNullable(firstName),
      toNullable(lastName),
      toNullable(phone),
      toNullable(jobTitle),
      toNullable(about),
      toNullable(gender),
      toNullable(country),
      toNullable(cityState),
      userId,
    ],
  );

  return result.rows[0];
};

export const getProfileData = async (
  userId: string,
): Promise<DBUserProfileWithAvatarRow | null> => {
  const result = await pool.query<DBUserProfileWithAvatarRow>(
    `SELECT email, first_name, last_name, phone, job_title, about, gender, country, city_state, avatar_url, created_at, updated_at
    FROM users WHERE id = $1`,
    [userId],
  );

  return result.rows[0] ?? null;
};

export const updateProfilePicture = async (
  userId: string,
  imageUrl: string,
  cloudinaryPublicId: string,
): Promise<string | null> => {
  const result = await pool.query<DBProfilePictureRow>(
    `UPDATE users
    SET 
      avatar_url = $1, 
      avatar_url_cloudinary_public_id = $2, 
      updated_at = NOW()
    WHERE id = $3
    RETURNING avatar_url`,
    [imageUrl, cloudinaryPublicId, userId],
  );

  return result.rows[0]?.avatar_url ?? null;
};
