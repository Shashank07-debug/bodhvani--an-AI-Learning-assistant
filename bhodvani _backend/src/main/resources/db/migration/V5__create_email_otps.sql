CREATE TABLE email_otps (
                            email      VARCHAR(254) PRIMARY KEY,
                            code_hash  VARCHAR(100) NOT NULL,
                            attempts   INTEGER NOT NULL,
                            sent_at    TIMESTAMPTZ NOT NULL,
                            expires_at TIMESTAMPTZ NOT NULL
);