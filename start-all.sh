#!/bin/bash

# Start both applications simultaneously

echo "🚀 Starting Microfrontend POC applications..."

# Start host app in background
echo "Starting Host Application on port 3000..."
cd /home/hardik/Practice/microfrontend/host-app
npm start &
HOST_PID=$!

# Give host app time to start
sleep 3

# Start microfrontend app in background
echo "Starting Microfrontend Application on port 3001..."
cd /home/hardik/Practice/microfrontend/microfrontend-app
npm start &
MICRO_PID=$!

echo "✅ Both applications started!"
echo "🌐 Host Application: http://localhost:3000"
echo "🌐 Microfrontend: http://localhost:3001"
echo ""
echo "Demo credentials:"
echo "Username: demo"
echo "Password: password123"
echo ""
echo "Press Ctrl+C to stop both applications"

# Function to cleanup processes on exit
cleanup() {
    echo ""
    echo "🛑 Stopping applications..."
    kill $HOST_PID $MICRO_PID 2>/dev/null
    exit 0
}

# Set trap to cleanup on script termination
trap cleanup SIGINT SIGTERM

# Wait for user to terminate
wait
