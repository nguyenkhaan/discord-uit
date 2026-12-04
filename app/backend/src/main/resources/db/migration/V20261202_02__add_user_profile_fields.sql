ALTER TABLE user_account
    ADD COLUMN display_name VARCHAR(50),
    ADD COLUMN phone_number VARCHAR(24),
    ADD COLUMN faculty VARCHAR(120),
    ADD COLUMN cohort VARCHAR(40),
    ADD COLUMN bio VARCHAR(500);
