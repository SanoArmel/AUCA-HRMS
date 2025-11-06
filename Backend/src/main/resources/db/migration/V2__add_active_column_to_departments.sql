-- Add active column to departments table if it doesn't exist
ALTER TABLE departments ADD COLUMN IF NOT EXISTS active BOOLEAN NOT NULL DEFAULT TRUE;

-- Update existing departments to be active
UPDATE departments SET active = TRUE WHERE active IS NULL;
