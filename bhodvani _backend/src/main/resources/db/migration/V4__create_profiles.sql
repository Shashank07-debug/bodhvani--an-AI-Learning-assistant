CREATE TABLE profiles (
                          id                 UUID PRIMARY KEY,
                          email              VARCHAR(254) NOT NULL UNIQUE,
                          preferred_language VARCHAR(10) NOT NULL DEFAULT 'en-IN'
);