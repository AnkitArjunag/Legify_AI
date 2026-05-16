#!/bin/bash

# Legify AI - Build and Setup Script
# This script installs all dependencies and sets up the development environment

echo "🔧 Legify AI - Build and Setup Script"
echo "====================================="

# Get script directory
SCRIPT_DIR="$( cd "$( dirname "${BASH_SOURCE[0]}" )" &> /dev/null && pwd )"

# Color codes for better output
RED='\033[0;31m'
GREEN='\033[0;32m'
YELLOW='\033[1;33m'
BLUE='\033[0;34m'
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

# Check system requirements
check_requirements() {
    print_status "Checking system requirements..."
    
    # Check Python 3
    if ! command -v python3 &> /dev/null; then
        print_error "Python 3 is not installed. Please install Python 3.8+ first."
        echo "Visit: https://www.python.org/downloads/"
        exit 1
    fi
    
    # Check pip
    if ! command -v pip3 &> /dev/null; then
        print_error "pip3 is not installed. Please install pip3 first."
        exit 1
    fi
    
    # Check Node.js
    if ! command -v node &> /dev/null; then
        print_error "Node.js is not installed. Please install Node.js 18+ first."
        echo "Visit: https://nodejs.org/"
        exit 1
    fi
    
    # Check npm
    if ! command -v npm &> /dev/null; then
        print_error "npm is not installed. Please install npm first."
        exit 1
    fi
    
    print_success "All system requirements satisfied!"
    echo "  - Python: $(python3 --version)"
    echo "  - Node.js: $(node --version)"
    echo "  - npm: $(npm --version)"
    echo ""
}

# Setup backend environment
setup_backend() {
    print_status "Setting up Python backend environment..."
    
    cd "$SCRIPT_DIR/server"
    
    # Create virtual environment if it doesn't exist
    if [ ! -d "venv" ]; then
        print_status "Creating Python virtual environment..."
        python3 -m venv venv
        print_success "Virtual environment created!"
    else
        print_status "Virtual environment already exists."
    fi
    
    # Activate virtual environment
    print_status "Activating virtual environment..."
    source venv/bin/activate
    
    # Upgrade pip
    print_status "Upgrading pip..."
    pip install --upgrade pip
    
    # Install Python dependencies
    print_status "Installing Python dependencies..."
    if [ -f "requirements.txt" ]; then
        pip install -r requirements.txt
        print_success "Python dependencies installed!"
    else
        print_error "requirements.txt not found!"
        exit 1
    fi
    
    # Setup environment file
    if [ ! -f ".env" ]; then
        print_warning ".env file not found. Creating from template..."
        if [ -f "env.example" ]; then
            cp env.example .env
            print_success ".env file created from template!"
            print_warning "Please edit server/.env and add your Gemini API key:"
            print_warning "GEMINI_API_KEY=your_actual_gemini_api_key_here"
        else
            print_error "env.example not found. Please create .env manually."
        fi
    else
        print_success ".env file already exists."
    fi
    
    cd "$SCRIPT_DIR"
}

# Setup frontend environment
setup_frontend() {
    print_status "Setting up React frontend environment..."
    
    cd "$SCRIPT_DIR"
    
    # Check package manager preference
    if command -v bun &> /dev/null && [ -f "bun.lockb" ]; then
        print_status "Using Bun package manager..."
        bun install
        print_success "Frontend dependencies installed with Bun!"
    else
        print_status "Installing Node.js dependencies with npm..."
        npm install
        print_success "Frontend dependencies installed with npm!"
    fi
}

# Verify installation
verify_installation() {
    print_status "Verifying installation..."
    
    # Check backend
    cd "$SCRIPT_DIR/server"
    if [ -d "venv" ] && [ -f ".env" ]; then
        print_success "Backend setup complete!"
    else
        print_error "Backend setup incomplete!"
        exit 1
    fi
    
    # Check frontend
    cd "$SCRIPT_DIR"
    if [ -d "node_modules" ] || [ -d ".bun" ]; then
        print_success "Frontend setup complete!"
    else
        print_error "Frontend setup incomplete!"
        exit 1
    fi
}

# Main execution
main() {
    echo ""
    check_requirements
    setup_backend
    echo ""
    setup_frontend
    echo ""
    verify_installation
    
    echo ""
    echo "🎉 Build and setup completed successfully!"
    echo "========================================="
    echo ""
    echo "Next steps:"
    echo "1. Edit server/.env with your Gemini API key (if not done already)"
    echo "2. Run './run.sh' to start the development servers"
    echo ""
    echo "Available commands:"
    echo "  ./build.sh  - Install dependencies and setup environment"
    echo "  ./run.sh    - Start development servers"
    echo ""
}

# Run main function
main
