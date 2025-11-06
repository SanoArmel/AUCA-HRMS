-- Fix the role constraint to accept the correct enum values
-- First, drop the existing constraint if it exists
ALTER TABLE users_auca DROP CONSTRAINT IF EXISTS users_auca_role_check;

-- Add the correct constraint for UserRole enum values
ALTER TABLE users_auca ADD CONSTRAINT users_auca_role_check 
CHECK (role IN ('HR', 'LECTURER', 'SUPERVISOR'));

-- Update any existing invalid role values to valid ones
UPDATE users_auca SET role = 'LECTURER' WHERE role NOT IN ('HR', 'LECTURER', 'SUPERVISOR') OR role IS NULL;





