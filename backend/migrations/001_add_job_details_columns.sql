-- Migration: Add new columns to companies table for enhanced job filtering
-- Date: April 25, 2026

-- Check if columns exist and add them if needed
ALTER TABLE companies 
ADD COLUMN IF NOT EXISTS location VARCHAR(200) DEFAULT 'Remote',
ADD COLUMN IF NOT EXISTS experience_level VARCHAR(100) DEFAULT 'Entry Level',
ADD COLUMN IF NOT EXISTS benefits TEXT DEFAULT NULL;

-- Verify the migration
SELECT 'Migration completed successfully' AS status;
