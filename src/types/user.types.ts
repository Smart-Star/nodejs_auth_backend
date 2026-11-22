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
