#!/bin/bash

# Legify AI - Development Server Runner
# This script starts both frontend and backend development servers

echo "🚀 Legify AI - Development Server Runner"
echo "========================================"

# Get script directory
SCRIPT_DIR="$( cd "$( dirname "${BASH_SOURCE[0]}" )" &> /dev/null && pwd )"

# Color codes for better output
RED='\033[0;31m'
GREEN='\033[0;32m'
YELLOW='\033[1;33m'
BLUE='\033[0;34m'
PURPLE='\033[0;35m'
CYAN='\033[0;36m'
NC='\033[0m' # No Color

# Function to print colored output
print_status() {
    echo -e "${BLUE}[INFO]${NC} $1"
}

print_success() {
    echo -e "${GREEN}[SUCCESS]${NC} $1"
}

print_warning() {
    echo -e "${YELLOW}[WARNING]${NC} $1"
}

print_error() {
    echo -e "${RED}[ERROR]${NC} $1"
}

print_server() {
    echo -e "${PURPLE}[SERVER]${NC} $1"
}

# Function to clean up background processes
cleanup() {
    echo ""
    print_warning "Shutting down all servers..."
    
    # Kill background jobs
    jobs -p | xargs -r kill 2>/dev/null
    
    # Additional cleanup for any remaining processes
    pkill -f "python main.py" 2>/dev/null || true
    pkill -f "npm run dev" 2>/dev/null || true
    pkill -f "vite" 2>/dev/null || true
    
    print_success "All servers stopped!"
    exit 0
}

# Set trap for cleanup on script exit
trap cleanup SIGINT SIGTERM EXIT

# Check if dependencies are installed
check_dependencies() {
    print_status "Checking if dependencies are installed..."
    
    # Check backend virtual environment
    if [ ! -d "$SCRIPT_DIR/server/venv" ]; then
        print_error "Backend virtual environment not found!"
        print_warning "Please run './build.sh' first to install dependencies."
        exit 1
    fi
    
    # Check frontend dependencies
    if [ ! -d "$SCRIPT_DIR/node_modules" ] && [ ! -d "$SCRIPT_DIR/.bun" ]; then
        print_error "Frontend dependencies not found!"
        print_warning "Please run './build.sh' first to install dependencies."
        exit 1
    fi
    
    # Check backend .env file
    if [ ! -f "$SCRIPT_DIR/server/.env" ]; then
        print_error "Backend .env file not found!"
        print_warning "Please run './build.sh' first and configure your environment."
        exit 1
    fi
    
    print_success "All dependencies are properly installed!"
}

# Start backend server
start_backend() {
    print_server "Starting Python/FastAPI backend server..."
    
    cd "$SCRIPT_DIR/server"
    
    # Activate virtual environment and start server in a subshell
    (source venv/bin/activate && python3 main.py) &
    BACKEND_PID=$!
    
    # Wait a moment for server to start
    sleep 2
    
    # Check if backend started successfully
    if kill -0 $BACKEND_PID 2>/dev/null; then
        print_success "Backend server started successfully!"
        echo -e "   ${CYAN}→${NC} PID: $BACKEND_PID"
        echo -e "   ${CYAN}→${NC} URL: http://localhost:3001"
        echo -e "   ${CYAN}→${NC} API Docs: http://localhost:3001/docs"
    else
        print_error "Backend server failed to start!"
        exit 1
    fi
}

# Start frontend server
start_frontend() {
    print_server "Starting React/Vite frontend server..."
    
    cd "$SCRIPT_DIR"
    
    # Determine which package manager to use
    if command -v bun &> /dev/null && [ -f "bun.lockb" ]; then
        print_status "Using Bun for frontend development..."
        bun run dev &
    else
        print_status "Using npm for frontend development..."
        npm run dev &
    fi
    
    FRONTEND_PID=$!
    
    # Wait a moment for server to start
    sleep 3
    
    # Check if frontend started successfully
    if kill -0 $FRONTEND_PID 2>/dev/null; then
        print_success "Frontend server started successfully!"
        echo -e "   ${CYAN}→${NC} PID: $FRONTEND_PID"
        echo -e "   ${CYAN}→${NC} URL: http://localhost:8080"
    else
        print_error "Frontend server failed to start!"
        exit 1
    fi
}

# Display running information
display_info() {
    echo ""
    echo "🎉 All servers are now running!"
    echo "=============================="
    echo ""
    echo -e "${GREEN}Frontend Application:${NC}"
    echo -e "  ${CYAN}→${NC} http://localhost:8080"
    echo ""
    echo -e "${GREEN}Backend API:${NC}"
    echo -e "  ${CYAN}→${NC} http://localhost:3001"
    echo -e "  ${CYAN}→${NC} API Documentation: http://localhost:3001/docs"
    echo ""
    echo -e "${YELLOW}Development Tools:${NC}"
    echo -e "  ${CYAN}→${NC} Press Ctrl+C to stop all servers"
    echo -e "  ${CYAN}→${NC} Check terminal output for live updates"
    echo ""
    echo "=============================="
    print_status "Monitoring servers... (Press Ctrl+C to stop)"
}

# Main execution function
main() {
    echo ""
    
    # Check if build script should be run
    if [ "$1" = "--build" ] || [ "$1" = "-b" ]; then
        print_status "Running build script first..."
        ./build.sh
        if [ $? -ne 0 ]; then
            print_error "Build failed! Please check the errors above."
            exit 1
        fi
        echo ""
    fi
    
    check_dependencies
    echo ""
    
    start_backend
    echo ""
    
    start_frontend
    
    display_info
    
    # Wait for all background processes
    wait
}

# Show help if requested
if [ "$1" = "--help" ] || [ "$1" = "-h" ]; then
    echo ""
    echo "Legify AI Development Server Runner"
    echo "=================================="
    echo ""
    echo "Usage: ./run.sh [options]"
    echo ""
    echo "Options:"
    echo "  -h, --help     Show this help message"
    echo "  -b, --build    Run build script before starting servers"
    echo ""
    echo "Examples:"
    echo "  ./run.sh              Start development servers"
    echo "  ./run.sh --build      Build dependencies and start servers"
    echo ""
    echo "Servers:"
    echo "  Frontend: http://localhost:8080 (React + Vite)"
    echo "  Backend:  http://localhost:3001 (Python + FastAPI)"
    echo ""
    exit 0
fi

# Run main function
main "$@"
