ALTER TABLE users
ADD CONSTRAINT users_gender_check CHECK (gender IN ('Male', 'Female', 'Other'));

/* 
ALTER TABLE users
DROP CONSTRAINT IF EXISTS users_gender_check;
*/