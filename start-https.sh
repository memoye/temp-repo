#!/bin/bash

set -e

# 1️⃣ Ensure mkcert is installed
if ! command -v mkcert &> /dev/null; then
    echo "❌ mkcert not found. Please install it first."
    echo "macOS: brew install mkcert nss"
    echo "Linux: sudo apt install libnss3-tools && wget https://dl.filippo.io/mkcert/latest?for=linux/amd64 -O mkcert && chmod +x mkcert && sudo mv mkcert /usr/local/bin/"
    exit 1
fi

# 2️⃣ Generate certs if missing
if [ ! -f localhost.pem ] || [ ! -f localhost-key.pem ]; then
    echo "🔑 Generating local SSL certificate..."
    mkcert localhost
fi

# 3️⃣ Get mkcert root CA path
CA_PEM="$(mkcert -CAROOT)/rootCA.pem"
if [ ! -f "$CA_PEM" ]; then
    echo "❌ mkcert root CA not found at $CA_PEM"
    exit 1
fi

# 4️⃣ Export CA so Node trusts HTTPS on localhost
export NODE_EXTRA_CA_CERTS="$CA_PEM"
echo "✅ Node will now trust mkcert certificates."

# 5️⃣ Build production Next.js
echo "📦 Building Next.js app..."
pnpm build

# 6️⃣ Start Next.js on port 3001
echo "🚀 Starting Next.js (HTTP on 3001)..."
PORT=3001 pnpm start &
NEXT_PID=$!

# 7️⃣ Start HTTPS proxy on port 3000
echo "🔐 Starting HTTPS proxy on port 3000..."
local-ssl-proxy \
  --source 3000 \
  --target 3001 \
  --cert localhost.pem \
  --key localhost-key.pem &

# 8️⃣ Wait for processes
wait $NEXT_PID

