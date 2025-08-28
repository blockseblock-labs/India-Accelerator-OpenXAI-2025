#!/usr/bin/env python3
"""
Setup script for Essay Feedback Tool with local Llama model support.
This script helps install dependencies and configure the local model.
"""

import os
import sys
import subprocess
import platform
from pathlib import Path

def run_command(command, description):
    """Run a command and handle errors."""
    print(f"🔄 {description}...")
    try:
        result = subprocess.run(command, shell=True, check=True, capture_output=True, text=True)
        print(f"✅ {description} completed successfully")
        return True
    except subprocess.CalledProcessError as e:
        print(f"❌ {description} failed: {e}")
        print(f"Error output: {e.stderr}")
        return False

def check_python_version():
    """Check if Python version is compatible."""
    version = sys.version_info
    if version.major < 3 or (version.major == 3 and version.minor < 8):
        print("❌ Python 3.8+ is required")
        return False
    print(f"✅ Python {version.major}.{version.minor}.{version.micro} detected")
    return True

def install_python_dependencies():
    """Install Python dependencies."""
    backend_dir = Path(__file__).parent / "backend"
    requirements_file = backend_dir / "requirements.txt"
    
    if not requirements_file.exists():
        print("❌ requirements.txt not found")
        return False
    
    return run_command(f"pip install -r {requirements_file}", "Installing Python dependencies")

def install_node_dependencies():
    """Install Node.js dependencies for both backend and frontend."""
    base_dir = Path(__file__).parent
    
    # Install backend dependencies
    backend_dir = base_dir / "backend"
    if not run_command(f"cd {backend_dir} && npm install", "Installing backend dependencies"):
        return False
    
    # Install frontend dependencies
    frontend_dir = base_dir / "frontend"
    if not run_command(f"cd {frontend_dir} && npm install", "Installing frontend dependencies"):
        return False
    
    return True

def create_model_download_script():
    """Create a script to help download a local Llama model."""
    script_content = '''#!/bin/bash
# Model download helper script
# This script helps you download a Llama-compatible model for local use

echo "🤖 Essay Feedback Tool - Model Download Helper"
echo "=============================================="
echo ""
echo "This script will help you download a Llama-compatible model for local use."
echo "You have several options:"
echo ""
echo "1. Download a small model (recommended for testing):"
echo "   - Llama-2-7B-Chat-GGML (4GB)"
echo "   - Phi-2-GGML (1.4GB)"
echo ""
echo "2. Download a medium model:"
echo "   - Llama-2-13B-Chat-GGML (8GB)"
echo ""
echo "3. Use your own model file"
echo ""

read -p "Choose option (1-3): " choice

case $choice in
    1)
        echo "Downloading Llama-2-7B-Chat-GGML (Q4_0)..."
        wget -O models/llama-2-7b-chat.ggmlv3.q4_0.bin "https://huggingface.co/TheBloke/Llama-2-7B-Chat-GGML/resolve/main/llama-2-7b-chat.ggmlv3.q4_0.bin"
        echo "export MODEL_PATH=$(pwd)/models/llama-2-7b-chat.ggmlv3.q4_0.bin" >> .env
        echo "✅ Model downloaded and configured!"
        ;;
    2)
        echo "Downloading Llama-2-13B-Chat-GGML (Q4_0)..."
        wget -O models/llama-2-13b-chat.ggmlv3.q4_0.bin "https://huggingface.co/TheBloke/Llama-2-13B-Chat-GGML/resolve/main/llama-2-13b-chat.ggmlv3.q4_0.bin"
        echo "export MODEL_PATH=$(pwd)/models/llama-2-13b-chat.ggmlv3.q4_0.bin" >> .env
        echo "✅ Model downloaded and configured!"
        ;;
    3)
        echo "Please place your model file in the models/ directory and set MODEL_PATH in .env"
        echo "Example: export MODEL_PATH=$(pwd)/models/your-model.bin"
        ;;
    *)
        echo "Invalid choice"
        exit 1
        ;;
esac
'''
    
    script_path = Path(__file__).parent / "download-model.sh"
    with open(script_path, 'w') as f:
        f.write(script_content)
    
    # Make it executable on Unix systems
    if platform.system() != "Windows":
        os.chmod(script_path, 0o755)
    
    print(f"✅ Model download script created: {script_path}")

def create_env_file():
    """Create a .env file template."""
    env_content = '''# Essay Feedback Tool Environment Configuration
# Set the path to your local Llama model (GGML format)
# Example: MODEL_PATH=/path/to/your/model.bin
MODEL_PATH=

# Backend port (optional, defaults to 4000)
PORT=4000
'''
    
    env_path = Path(__file__).parent / ".env"
    if not env_path.exists():
        with open(env_path, 'w') as f:
            f.write(env_content)
        print(f"✅ Environment file created: {env_path}")
    else:
        print(f"ℹ️  Environment file already exists: {env_path}")

def create_models_directory():
    """Create models directory."""
    models_dir = Path(__file__).parent / "models"
    models_dir.mkdir(exist_ok=True)
    print(f"✅ Models directory created: {models_dir}")

def main():
    """Main setup function."""
    print("🚀 Essay Feedback Tool Setup")
    print("============================")
    print()
    
    # Check Python version
    if not check_python_version():
        sys.exit(1)
    
    # Create models directory
    create_models_directory()
    
    # Create environment file
    create_env_file()
    
    # Install dependencies
    if not install_python_dependencies():
        print("❌ Failed to install Python dependencies")
        sys.exit(1)
    
    if not install_node_dependencies():
        print("❌ Failed to install Node.js dependencies")
        sys.exit(1)
    
    # Create model download script
    create_model_download_script()
    
    print()
    print("🎉 Setup completed successfully!")
    print()
    print("Next steps:")
    print("1. Download a Llama model:")
    print("   - Run: ./download-model.sh (Linux/Mac)")
    print("   - Or manually download a GGML model and set MODEL_PATH in .env")
    print()
    print("2. Start the backend:")
    print("   cd backend && npm start")
    print()
    print("3. Start the frontend:")
    print("   cd frontend && npm run dev")
    print()
    print("4. Open your browser to the URL shown by the frontend")
    print()
    print("Note: If you don't have a model, the app will run in demo mode.")

if __name__ == "__main__":
    main()
