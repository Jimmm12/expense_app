-- Initialize database
-- This script runs when PostgreSQL container starts for the first time

-- Create extension if needed
CREATE EXTENSION IF NOT EXISTS "uuid-ossp";

-- The database and user are already created by environment variables
-- This file is for any additional setup if needed in the future
