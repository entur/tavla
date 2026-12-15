#!/bin/bash
set -e

# Script to start Redis for local development

echo "Starting Redis for local development..."

# Check if Redis is installed
if ! command -v redis-server &> /dev/null; then
    echo "Redis is not installed. Install Redis to continue."
    exit 1
fi

# Kill any existing Redis processes
echo "Stopping any existing Redis processes..."
pkill redis-server 2>/dev/null || true

# Wait a bit for processes to stop
sleep 2

# Start Redis in background
echo "Starting Redis on port 6379..."
redis-server $(dirname "$0")/redis.conf --daemonize yes

# Wait for Redis to start
sleep 2
if ! redis-cli -p 6379 -a super_secret_redis_pw --no-auth-warning PING &> /dev/null; then
    echo "Redis did not start. See the error above."
    exit 1
fi

# Initialize active_boards counter
echo "Initializing active_boards counter..."
redis-cli -p 6379 -a super_secret_redis_pw --no-auth-warning SET active_boards 0

echo "Redis setup complete!"
echo "Redis: localhost:6379"
echo "Password: super_secret_redis_pw"
echo ""
echo "To stop Redis, run: ./stop-redis.sh"
