#!/bin/bash
set -e

echo "🚀 Scan2Tips Deployment Script"
echo "=============================="

# Colors
RED='\033[0;31m'
GREEN='\033[0;32m'
YELLOW='\033[1;33m'
NC='\033[0m'

# Check environment
if [ -z "$1" ]; then
    echo -e "${RED}Error: Please specify environment (local|staging|production)${NC}"
    echo "Usage: ./scripts/deploy.sh [local|staging|production]"
    exit 1
fi

ENV=$1

case $ENV in
    local)
        echo -e "${GREEN}Deploying to LOCAL environment...${NC}"
        docker-compose -f docker-compose.yml down
        docker-compose -f docker-compose.yml up --build -d
        echo -e "${GREEN}✅ Local deployment complete!${NC}"
        echo "Frontend: http://localhost:3000"
        echo "API: http://localhost:4000"
        echo "SQL Server: localhost:1433"
        ;;

    staging)
        echo -e "${YELLOW}Deploying to STAGING environment...${NC}"
        # Add your staging deployment commands
        # Example for Render:
        # curl -X POST "$RENDER_DEPLOY_HOOK"
        echo -e "${GREEN}✅ Staging deployment triggered!${NC}"
        ;;

    production)
        echo -e "${YELLOW}Deploying to PRODUCTION environment...${NC}"
        read -p "Are you sure? (yes/no): " confirm
        if [ "$confirm" != "yes" ]; then
            echo "Deployment cancelled."
            exit 0
        fi
        # Add your production deployment commands
        echo -e "${GREEN}✅ Production deployment triggered!${NC}"
        ;;

    *)
        echo -e "${RED}Error: Unknown environment '$ENV'${NC}"
        echo "Valid options: local, staging, production"
        exit 1
        ;;
esac
