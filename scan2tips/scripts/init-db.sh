#!/bin/bash
set -e

echo "🗄️ Initializing Scan2Tips Database"
echo "===================================="

# Wait for SQL Server to be ready
echo "Waiting for SQL Server..."
for i in $(seq 1 30); do
    if /opt/mssql-tools/bin/sqlcmd -S "$DB_SERVER" -U "$DB_USER" -P "$DB_PASSWORD" -Q "SELECT 1" > /dev/null 2>&1; then
        echo "✅ SQL Server is ready!"
        break
    fi
    echo "Attempt $i/30..."
    sleep 2
done

# Run schema
echo "Running database schema..."
cd backend
npm run init-db

echo "✅ Database initialized!"
