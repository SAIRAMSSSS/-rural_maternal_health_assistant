#!/bin/bash
# MAMA-SAFE Raspberry Pi 5 Setup Script
# Run this on a fresh Raspberry Pi OS (64-bit) installation

set -e

echo "🤱 Setting up MAMA-SAFE on Raspberry Pi 5..."

# Update system
echo "📦 Updating system packages..."
sudo apt-get update && sudo apt-get upgrade -y

# Install dependencies
echo "🔧 Installing dependencies..."
sudo apt-get install -y \
    python3-pip \
    python3-venv \
    git \
    libopenblas-dev \
    libomp-dev \
    sqlcipher \
    libsqlcipher-dev

# Install Docker
echo "🐳 Installing Docker..."
curl -sSL https://get.docker.com | sh
sudo usermod -aG docker $USER

# Create project directory
mkdir -p ~/mama-safe
cd ~/mama-safe

# Clone repository
echo "📥 Cloning MAMA-SAFE repository..."
git clone https://github.com/healthai/mama-safe.git .

# Download MedGemma model (quantized for edge)
echo "🧠 Downloading MedGemma model (2.1GB)..."
mkdir -p models
wget -q --show-progress \
    https://huggingface.co/TheBloke/MedGemma-4B-IT-GGUF/resolve/main/medgemma-4b-it.Q4_K_M.gguf \
    -O models/medgemma-4b-it-q4_k_m.gguf

# Build and start services
echo "🚀 Building and starting MAMA-SAFE..."
cd deployment
docker-compose up -d --build

echo ""
echo "✅ MAMA-SAFE setup complete!"
echo ""
echo "📱 Access the application at:"
echo "   Local: http://localhost"
echo "   Network: http://$(hostname -I | awk '{print $1}')"
echo ""
echo "🔌 Keep the Raspberry Pi connected to power."
echo "📊 View logs: docker-compose logs -f"
echo "🛑 Stop: docker-compose down"
echo ""
echo "For support, visit: https://github.com/healthai/mama-safe/issues"
