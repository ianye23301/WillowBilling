#!/bin/bash

# Get the directory where the script is located
SCRIPT_DIR="$( cd "$( dirname "${BASH_SOURCE[0]}" )" && pwd )"

# Create logs directory if it doesn't exist
mkdir -p "$SCRIPT_DIR/logs"

echo "Starting ngrok..."
nohup ngrok http --domain=pup-lenient-poorly.ngrok-free.app 8000 > "$SCRIPT_DIR/logs/ngrok.log" 2>&1 &
NGROK_PID=$!
echo "Ngrok started with PID: $NGROK_PID"

# Wait for ngrok to initialize
sleep 5
echo "Waited 5 seconds for ngrok to initialize"

echo "Activating Python virtual environment..."
source "$SCRIPT_DIR/../../../venv/bin/activate"
if [ $? -ne 0 ]; then
    echo "Error: Failed to activate virtual environment. Check if it exists and the path is correct."
    exit 1
fi
echo "Virtual environment activated successfully"

echo "Starting Python app..."
python3 "$SCRIPT_DIR/app.py" > "$SCRIPT_DIR/logs/python_app.log" 2>&1 &
PYTHON_PID=$!
echo "Python app process started with PID: $PYTHON_PID"

# Give the server a few seconds to start
echo "Waiting for Python app to initialize..."
sleep 15

echo "Sending curl request to activate scrape-aetna function..."
curl -X POST http://localhost:8000/scrape_eligibility
if [ $? -ne 0 ]; then
    echo "Error: Failed to send curl request. Check if the app is running and the endpoint is correct."
    echo "Last 20 lines of Python app log:"
    tail -n 20 "$SCRIPT_DIR/logs/python_app.log"
    exit 1
fi
echo "Curl request sent successfully"

echo "Startup script completed"
echo "Killing ngrok and Python services..."
kill $NGROK_PID
kill $PYTHON_PID
echo "Ngrok and Python services killed"

deactivate

# Keep the script running to maintain the Python app
wait $PYTHON_PID
