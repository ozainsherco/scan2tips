# Security Policy

## Reporting Vulnerabilities

If you discover a security vulnerability, please email us at security@scan2tips.com instead of opening a public issue.

## Supported Versions

| Version | Supported |
|---------|-----------|
| 1.x     | ✅ Yes    |
| < 1.0   | ❌ No     |

## Security Measures

- All API endpoints use JWT authentication
- Passwords are hashed with bcrypt
- SQL injection prevented via parameterized queries
- Stripe webhooks verified with signature
- Environment variables for all secrets
- Dependabot alerts enabled
