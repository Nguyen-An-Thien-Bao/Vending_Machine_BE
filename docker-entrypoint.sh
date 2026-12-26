#!/bin/sh
set -e

echo "Running database migrations..."
node dist/db/scripts/run-migrations.js

echo "Running RBAC seed..."
node dist/db/scripts/run-seed-rbac.js

# Start the application
echo "Starting application..."
exec node dist/main.js

