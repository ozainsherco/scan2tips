# Contributing to Scan2Tips

## Development Workflow

### Branching Strategy
We use **GitHub Flow**:
- `main` — Production-ready code
- `develop` — Integration branch
- `feature/*` — New features
- `fix/*` — Bug fixes
- `hotfix/*` — Critical production fixes

### Commit Convention
```
feat: add new payment method
fix: resolve Stripe webhook issue
docs: update API documentation
style: format code with prettier
refactor: restructure payment service
test: add unit tests for auth
ci: update GitHub Actions workflow
chore: update dependencies
```

### Pull Request Process
1. Create a feature branch from `develop`
2. Make your changes with tests
3. Run `npm run test` and `npm run build`
4. Push and create a PR to `develop`
5. Require 1 review approval
6. Squash and merge

## Setting Up Locally

```bash
# Clone your fork
git clone https://github.com/YOUR_USERNAME/scan2tips.git
cd scan2tips

# Run setup script
./scripts/setup-github.sh

# Start development
docker-compose up --build
```

## Code Style
- **Backend**: ESLint + Prettier
- **Frontend**: ESLint + Prettier
- **TypeScript**: Strict mode enabled
