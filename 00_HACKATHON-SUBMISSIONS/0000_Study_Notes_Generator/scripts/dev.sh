#!/bin/bash

# Study Notes Generator Development Script
# This script runs both frontend and backend development servers concurrently

set -e

# Colors for output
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

# Check if required tools are installed
check_dependencies() {
    print_status "Checking dependencies..."
    
    if ! command -v node &> /dev/null; then
        print_error "Node.js is not installed. Please install Node.js 18+"
        exit 1
    fi
    
    if ! command -v npm &> /dev/null; then
        print_error "npm is not installed. Please install npm"
        exit 1
    fi
    
    if ! command -v python3 &> /dev/null; then
        print_error "Python 3 is not installed. Please install Python 3.11+"
        exit 1
    fi
    
    # Check for poetry or pip
    if ! command -v poetry &> /dev/null; then
        if ! command -v pip &> /dev/null; then
            print_error "Neither poetry nor pip is installed. Please install one of them"
            exit 1
        else
            print_warning "Poetry not found, using pip instead"
            USE_PIP=true
        fi
    else
        USE_PIP=false
    fi
    
    print_success "Dependencies check passed"
}

# Install frontend dependencies
install_frontend() {
    print_status "Installing frontend dependencies..."
    cd frontend
    if [ ! -d "node_modules" ]; then
        npm install
        print_success "Frontend dependencies installed"
    else
        print_status "Frontend dependencies already installed"
    fi
    cd ..
}

# Install backend dependencies
install_backend() {
    print_status "Installing backend dependencies..."
    cd backend
    if [ "$USE_PIP" = true ]; then
        if [ ! -f "requirements.txt" ]; then
            print_error "requirements.txt not found. Please create it or install poetry"
            exit 1
        fi
        pip install -r requirements.txt
    else
        poetry install
    fi
    print_success "Backend dependencies installed"
    cd ..
}

# Function to cleanup background processes on exit
cleanup() {
    print_status "Shutting down development servers..."
    kill $FRONTEND_PID $BACKEND_PID 2>/dev/null || true
    exit 0
}

# Set up signal handlers
trap cleanup SIGINT SIGTERM

# Main execution
main() {
    print_status "Starting Study Notes Generator development environment..."
    
    # Check dependencies
    check_dependencies
    
    # Install dependencies
    install_frontend
    install_backend
    
    print_status "Starting development servers..."
    print_status "Frontend will be available at: http://localhost:3000"
    print_status "Backend API will be available at: http://localhost:8000"
    print_status "API documentation at: http://localhost:8000/docs"
    echo ""
    
    # Start backend server
    print_status "Starting backend server..."
    cd backend
    if [ "$USE_PIP" = true ]; then
        uvicorn main:app --reload --host 0.0.0.0 --port 8000 &
    else
        poetry run uvicorn main:app --reload --host 0.0.0.0 --port 8000 &
    fi
    BACKEND_PID=$!
    cd ..
    
    # Wait a moment for backend to start
    sleep 2
    
    # Start frontend server
    print_status "Starting frontend server..."
    cd frontend
    npm run dev &
    FRONTEND_PID=$!
    cd ..
    
    print_success "Development servers started successfully!"
    print_status "Press Ctrl+C to stop all servers"
    
    # Wait for background processes
    wait
}

# Run main function
main
