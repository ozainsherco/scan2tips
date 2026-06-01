#!/bin/bash
set -e

echo "🔗 Setting up Scan2Tips for GitHub"
echo "==================================="

# Check if git is initialized
if [ ! -d .git ]; then
    echo "Initializing Git repository..."
    git init
fi

# Check remote
if ! git remote get-url origin > /dev/null 2>&1; then
    echo ""
    echo "Please enter your GitHub repository URL:"
    echo "Example: https://github.com/username/scan2tips.git"
    read -p "> " repo_url
    git remote add origin "$repo_url"
fi

# Create .gitignore if not exists
if [ ! -f .gitignore ]; then
    cat > .gitignore << 'EOF'
# Dependencies
node_modules/
*/node_modules/

# Build outputs
build/
dist/
*.tsbuildinfo

# Environment
.env
.env.local
.env.*.local

# IDE
.vscode/
.idea/
*.swp
*.swo

# OS
.DS_Store
Thumbs.db

# Logs
*.log
npm-debug.log*
yarn-debug.log*

# Testing
coverage/

# Docker
.docker/
EOF
fi

# Initial commit
git add .
git commit -m "Initial commit: Scan2Tips full-stack platform" || echo "Nothing to commit"

echo ""
echo "✅ Repository ready for GitHub!"
echo ""
echo "Next steps:"
echo "1. Create a repository on GitHub (don't initialize with README)"
echo "2. Run: git push -u origin main"
echo "3. Add your secrets in GitHub Settings > Secrets and variables > Actions"
echo ""
echo "Required secrets:"
echo "  - REACT_APP_API_URL"
echo "  - REACT_APP_STRIPE_ENABLED"
echo "  - REACT_APP_STRIPE_PUBLISHABLE_KEY"
echo "  - STRIPE_SECRET_KEY (for backend)"
