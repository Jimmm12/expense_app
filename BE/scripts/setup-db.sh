#!/bin/bash

# Wait for database to be ready
echo "Waiting for database to be ready..."
sleep 5

# Push database schema
echo "Pushing database schema..."
npx prisma db push

# Seed database if needed
echo "Seeding database..."
npm run seed

echo "Database setup completed!"
