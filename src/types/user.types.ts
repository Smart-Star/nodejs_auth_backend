export type User = {
  id: string;
  email: string;
  role: string;
  google_id?: string | null;
  created_at?: Date;
  updated_at?: Date;
};

export type DBUserRow = {
  id: string;
  email: string;
  role: string;
  created_at: Date;
};

export type DBUserWithPasswordRow = DBUserRow & {
  password_hash: string | null;
};

export type DBUserResetTokenRow = {
  id: string;
  email: string;
  reset_token: string | null;
  reset_token_expiry: Date | null;
  updated_at: Date;
};

export type TokenPayload = {
  userId: string;
  email: string;
  role: string;
};

export type UserProfile = {
  firstName?: string;
  lastName?: string;
  phone?: string;
  jobTitle?: string;
  about?: string;
  gender?: "Male" | "Female" | "Other";
  country?: string;
  cityState?: string;
};

export type DBUserProfileRow = {
  first_name: string | null;
  last_name: string | null;
  email: string;
  phone: string | null;
  job_title: string | null;
  about: string | null;
  gender: "Male" | "Female" | "Other" | null;
  country: string | null;
  city_state: string | null;
  created_at: Date;
  updated_at: Date;
};

export type DBUserProfileWithAvatarRow = DBUserProfileRow & {
  avatar_url: string | null;
};

export type DBProfilePictureRow = {
  avatar_url: string;
};
