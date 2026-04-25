#!/bin/bash

# Database Migration Setup Script
# This script adds the new columns required for job filtering feature

DB_HOST="${DB_HOST:-localhost}"
DB_USER="${DB_USER:-root}"
DB_PASSWORD="${DB_PASSWORD:-}"
DB_NAME="${DB_NAME:-placement_tracker}"

echo "🔄 Running database migration..."

# Check if .env file exists and source it
if [ -f .env ]; then
    export $(cat .env | xargs)
fi

# Run the migration SQL
mysql -h "$DB_HOST" -u "$DB_USER" -p"$DB_PASSWORD" "$DB_NAME" << EOF
-- Add missing columns to companies table
ALTER TABLE companies 
ADD COLUMN IF NOT EXISTS location VARCHAR(200) DEFAULT 'Remote';

ALTER TABLE companies 
ADD COLUMN IF NOT EXISTS experience_level VARCHAR(100) DEFAULT 'Entry Level';

ALTER TABLE companies 
ADD COLUMN IF NOT EXISTS benefits TEXT;

-- Update existing records with sample values
UPDATE companies SET location = 'Bangalore, India' WHERE location IS NULL AND id <= 5;
UPDATE companies SET location = 'Remote' WHERE location IS NULL;
UPDATE companies SET experience_level = 'Entry Level' WHERE experience_level IS NULL;

SELECT CONCAT('✅ Migration successful! Companies table now has ', COUNT(*), ' job listings.') FROM companies;
EOF

echo "✅ Database migration completed!"
