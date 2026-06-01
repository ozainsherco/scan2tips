#!/bin/sh
# Wait for SQL Server to be ready
echo "Waiting for SQL Server..."
for i in $(seq 1 30); do
  /opt/mssql-tools/bin/sqlcmd -S "$DB_SERVER" -U "$DB_USER" -P "$DB_PASSWORD" -Q "SELECT 1" > /dev/null 2>&1
  if [ $? -eq 0 ]; then
    echo "SQL Server is ready!"
    exit 0
  fi
  echo "Attempt $i/30..."
  sleep 2
done
echo "SQL Server did not become ready in time"
exit 1
