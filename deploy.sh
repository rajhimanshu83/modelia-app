#!/bin/bash

# Modelia AI Studio - Vercel Deployment Script
# This script helps you deploy both backend and frontend to Vercel

set -e

echo "🚀 Modelia AI Studio - Vercel Deployment"
echo "========================================"
echo ""

# Check if Vercel CLI is installed
if ! command -v vercel &> /dev/null; then
    echo "❌ Vercel CLI not found. Please install it first:"
    echo "   npm install -g vercel"
    exit 1
fi

# Check if user is logged in to Vercel
echo "Checking Vercel login status..."
if ! vercel whoami &> /dev/null; then
    echo "❌ Not logged into Vercel. Please login:"
    echo "   vercel login"
    exit 1
fi

echo "✅ Vercel CLI is ready"
echo ""

# Deploy Backend
echo "📦 Deploying Backend..."
echo "========================"
cd backend
npm install
echo ""
echo "Deploying to Vercel..."
vercel --prod
BACKEND_URL=$(vercel ls --meta | head -n 1 | awk '{print $1}')
echo ""
echo "✅ Backend deployed!"
echo "💾 Backend URL: $BACKEND_URL"
echo ""
echo "⚠️  IMPORTANT: Add these environment variables in Vercel dashboard:"
echo "   1. Go to Vercel project settings"
echo "   2. Add JWT_SECRET = $(openssl rand -base64 32)"
echo "   3. Redeploy the project"
echo ""
read -p "Press ENTER after setting environment variables and redeploying... "
cd ..

# Deploy Frontend
echo ""
echo "🎨 Deploying Frontend..."
echo "========================"
cd frontend
npm install
echo ""
echo "Updating frontend environment variable..."
echo "NEXT_PUBLIC_API_URL=$BACKEND_URL" > .env.production.local
echo ""
echo "Deploying to Vercel..."
vercel --prod
FRONTEND_URL=$(vercel ls --meta | head -n 1 | awk '{print $1}')
echo ""
echo "✅ Frontend deployed!"
echo "🌐 Frontend URL: $FRONTEND_URL"
echo ""
cd ..

# Summary
echo ""
echo "🎉 Deployment Complete!"
echo "======================="
echo ""
echo "🔗 Frontend: $FRONTEND_URL"
echo "🔗 Backend:  $BACKEND_URL"
echo ""
echo "📝 Next Steps:"
echo "1. Visit $FRONTEND_URL in your browser"
echo "2. Register a new account"
echo "3. Upload an image"
echo "4. Generate a result"
echo "5. Check the recent generations list"
echo ""
echo "📚 For more info, see: README.md, DEPLOYMENT.md, VERCEL_READY.md"
echo ""
