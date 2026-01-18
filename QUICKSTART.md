# ConfigDoctor - Quick Start Guide

A practical walkthrough of ConfigDoctor features and usage patterns.

## Installation

### From NPM Registry
```bash
npm install -g configdoctor
```

### From Source
```bash
git clone https://github.com/yourusername/configdoctor.git
cd configdoctor
npm install
npm run build
npm link
```

## Quick Start (5 minutes)

### 1. Scan Your First Config

```bash
# Scan current directory
configdoctor scan .

# Scan specific directory
configdoctor scan ./backend

# Scan specific file
configdoctor scan .env
```

### 2. Understand the Output

ConfigDoctor groups issues by severity:

```
❌ CRITICAL ISSUES (2)        ← Security problems, fix immediately
⚠  WARNING ISSUES (1)         ← Configuration problems, address soon
ℹ  INFO ISSUES (4)            ← Optimization suggestions
```

### 3. Fix Issues

Each issue shows:
- **File location**: Where the problem is
- **Rule name**: Which check caught it
- **Message**: What's wrong
- **Recommendation**: How to fix it

Example:
```
C:\project\.env
Rule: security-risks
Message: Insecure protocol in DATABASE_URL: http://localhost:5432/mydb
Recommendation: Use HTTPS/WSS instead of HTTP/WS for DATABASE_URL
```

## Common Scenarios

### Scenario 1: Securing Database Credentials

**Problem:**
```env
DATABASE_URL=http://localhost:5432/mydb
DB_PASSWORD=admin
```

**Run:**
```bash
configdoctor scan .env
```

**Output:**
```
Critical Issue: Weak default password detected: DB_PASSWORD=admin
Recommendation: Use a strong, unique password

Critical Issue: Insecure protocol in DATABASE_URL
Recommendation: Use HTTPS/WSS instead
```

**Solution:**
```env
DATABASE_URL=postgresql://user:pass@prod.db.example.com:5432/mydb
DB_PASSWORD=${DB_PASSWORD}  # Use environment variable
```

---

### Scenario 2: Environment Variable Template

**Problem:** Missing variables in .env file

**Files:**
```
.env.example:
DATABASE_URL=<your-database-url>
API_KEY=<your-api-key>
SECRET_KEY=<your-secret>

.env:
DATABASE_URL=postgresql://localhost/dev
# Missing API_KEY and SECRET_KEY
```

**Run:**
```bash
configdoctor scan .env
```

**Output:**
```
Warning: Missing environment variable: API_KEY
Recommendation: Add API_KEY to your .env file. See .env.example for reference.

Warning: Missing environment variable: SECRET_KEY
Recommendation: Add SECRET_KEY to your .env file. See .env.example for reference.
```

**Solution:**
Add the missing variables to .env:
```env
DATABASE_URL=postgresql://localhost/dev
API_KEY=sk-your-actual-key
SECRET_KEY=your-actual-secret
```

---

### Scenario 3: CORS Configuration

**Problem:**
```json
{
  "cors": "*",
  "allow_all_origins": true
}
```

**Run:**
```bash
configdoctor scan config.json
```

**Output:**
```
Critical: Insecure CORS configuration: cors=*
Recommendation: Specify allowed origins explicitly instead of using wildcards.
```

**Solution:**
```json
{
  "cors": {
    "enabled": true,
    "origins": [
      "https://app.example.com",
      "https://www.example.com"
    ]
  }
}
```

---

### Scenario 4: Debug Mode in Production

**Problem:**
```env
NODE_ENV=production
DEBUG=true
```

**Run:**
```bash
configdoctor scan .env --strict
```

**Output:**
```
Warning: Debug mode is enabled: DEBUG=true
Recommendation: Disable debug mode in production environments
```

**Exit code:** 1 (because of --strict mode)

**Solution:**
```env
NODE_ENV=production
DEBUG=false
```

---

### Scenario 5: Performance Configuration

**Problem:**
```yaml
cache:
  enabled: false
logging:
  level: debug
compression:
  enabled: false
```

**Run:**
```bash
configdoctor scan config.yaml
```

**Output:**
```
Info: Caching is disabled: cache.enabled=false
Recommendation: Enable caching to improve performance

Info: Verbose logging enabled: logging.level=debug
Recommendation: Use info or warn level in production

Info: Compression is disabled: compression.enabled=false
Recommendation: Enable compression (gzip/brotli) to reduce bandwidth
```

**Solution:**
```yaml
cache:
  enabled: true
  ttl: 3600
logging:
  level: info
compression:
  enabled: true
  level: 6
```

---

## Output Formats

### Console Output (Default)

Human-readable, colored output optimized for terminals:

```bash
configdoctor scan .
```

Shows:
- Issues grouped by severity
- Color-coded (red for critical, yellow for warnings, blue for info)
- File paths and issue recommendations
- Summary statistics

### JSON Output

Machine-readable format for CI/CD integration:

```bash
configdoctor scan . --format json
```

Returns:
```json
{
  "timestamp": "2024-01-18T...",
  "scannedFiles": ["config.json", ".env"],
  "issues": [
    {
      "severity": "critical",
      "file": "config.json",
      "rule": "security-risks",
      "message": "...",
      "recommendation": "..."
    }
  ],
  "summary": {
    "critical": 1,
    "warning": 2,
    "info": 1,
    "total": 4
  }
}
```

**Use in scripts:**
```bash
# Parse JSON output
configdoctor scan . --format json | jq '.summary.critical'

# Fail if critical issues
configdoctor scan . --format json | jq -e '.summary.critical > 0' && exit 1
```

---

## Command-Line Options

```bash
USAGE:
  configdoctor scan [PATH] [OPTIONS]

OPTIONS:
  --format <FORMAT>    Output format: console (default) or json
  --strict             Treat warnings as errors (exit code 1)
  --help               Show help message
  --version            Show version
```

### Examples

```bash
# Scan with all options
configdoctor scan . --format json --strict

# Get version
configdoctor --version

# Get help
configdoctor --help

# Scan specific file
configdoctor scan ./config/database.json

# Scan with strict mode (fail on warnings)
configdoctor scan . --strict
```

---

## CI/CD Integration

### GitHub Actions

```yaml
name: Config Check
on: [push, pull_request]

jobs:
  config-doctor:
    runs-on: ubuntu-latest
    steps:
      - uses: actions/checkout@v3
      - uses: actions/setup-node@v3
        with:
          node-version: '18'
      
      - name: Install ConfigDoctor
        run: npm install -g configdoctor
      
      - name: Scan configurations
        run: configdoctor scan . --strict
```

### GitLab CI

```yaml
config_check:
  image: node:18
  script:
    - npm install -g configdoctor
    - configdoctor scan . --strict
```

### Jenkins

```groovy
stage('Config Check') {
  steps {
    sh '''
      npm install -g configdoctor
      configdoctor scan . --strict
    '''
  }
}
```

### CircleCI

```yaml
jobs:
  config-check:
    docker:
      - image: node:18
    steps:
      - checkout
      - run: npm install -g configdoctor
      - run: configdoctor scan . --strict
```

---

## Understanding Detection Rules

### 1. Missing Variables

**What it checks:**
- Variables in `.env.example` but not in `.env`

**Example:**
```
.env.example:
DATABASE_URL=...
API_KEY=...

.env:
DATABASE_URL=postgres://...
# Missing API_KEY
```

**Fix:** Add missing variables to .env

---

### 2. Bad Defaults

**What it checks:**
- Debug mode enabled (`DEBUG=true`)
- Weak passwords (`admin`, `password`, `123456`)
- Empty secrets (empty string, `null`, `undefined`)

**Examples:**
```
DEBUG=true                          ← Warning
DB_PASSWORD=admin                   ← Critical
API_SECRET=                         ← Critical
```

**Fix:** Disable debug, use strong passwords, provide all secrets

---

### 3. Security Risks

**What it checks:**
- Hardcoded secrets and API keys
- Insecure URLs (`http://` for sensitive endpoints)
- CORS misconfiguration (`*` wildcard)
- Overly permissive settings

**Examples:**
```
DATABASE_URL=http://localhost:5432/mydb     ← Critical
API_KEY=sk-1234567890abcdefghij            ← Critical
CORS=*                                       ← Critical
ALLOW_ALL_ORIGINS=true                       ← Critical
```

**Fix:** Use environment variables, use HTTPS, specify origins, restrict access

---

### 4. Performance Issues

**What it checks:**
- Disabled caching (`cache_enabled=false`)
- Excessive logging (`log_level=debug`)
- Disabled compression
- Unbounded connection pools
- Very high timeout values

**Examples:**
```
CACHE_ENABLED=false                 ← Info
LOG_LEVEL=debug                     ← Info
COMPRESSION=false                   ← Info
POOL_SIZE=unlimited                 ← Warning
CONNECTION_TIMEOUT=86400            ← Info
```

**Fix:** Enable performance features, reduce logging, set limits

---

## Exit Codes

ConfigDoctor uses exit codes for CI/CD:

```
0 = Success (no critical issues, or only info issues)
1 = Failure (critical issues found, or warnings in --strict mode)
```

**Check in scripts:**
```bash
configdoctor scan .
if [ $? -ne 0 ]; then
  echo "Configuration issues found!"
  exit 1
fi
```

---

## Troubleshooting

### Issue: "Path not found"

```bash
configdoctor scan /nonexistent/path
# Error: Path not found: /nonexistent/path
```

**Solution:** Verify the path exists
```bash
configdoctor scan .
```

---

### Issue: No config files found

```bash
configdoctor scan .
# ConfigDoctor Scan Results
# Total files scanned: 0
```

**Cause:** No .env, .json, .yaml, .yml, or .ini files in directory

**Solution:** Verify you have config files
```bash
ls -la *.env *.json *.yaml
```

---

### Issue: False positives in JSON output

Some configs may have false positives. Verify recommendations:

```bash
configdoctor scan config.json --format json | jq '.issues[] | .message'
```

Review each issue against your actual configuration needs.

---

## Tips & Best Practices

### 1. Use .env.example

Always maintain a `.env.example` template:

```env
# .env.example (no secrets, just structure)
DATABASE_URL=postgresql://user:pass@localhost:5432/dbname
API_KEY=your_api_key_here
SECRET_KEY=your_secret_key_here
```

Then ConfigDoctor will warn about missing variables.

### 2. Use Environment Variable References

Never hardcode secrets. Use references instead:

```env
# ✅ Good
DB_PASSWORD=${DB_PASSWORD}
API_KEY=${API_KEY}

# ❌ Bad
DB_PASSWORD=mypassword
API_KEY=sk-1234567890
```

### 3. Run Before Deployment

Add to your pre-deployment checklist:

```bash
# Before pushing to production
configdoctor scan . --strict
if [ $? -eq 0 ]; then
  npm run build && npm run deploy
fi
```

### 4. Integrate with Git Hooks

```bash
#!/bin/bash
# .git/hooks/pre-push

echo "Running ConfigDoctor..."
configdoctor scan . --strict

if [ $? -ne 0 ]; then
  echo "❌ Configuration issues found. Push cancelled."
  exit 1
fi

echo "✅ Configuration check passed!"
```

### 5. Monitor Over Time

Store JSON reports to track configuration health:

```bash
mkdir -p reports
configdoctor scan . --format json > reports/$(date +%Y-%m-%d).json
```

---

## Support & Feedback

- **Bug Reports**: GitHub Issues
- **Questions**: GitHub Discussions
- **Contributing**: See CONTRIBUTING.md
- **Documentation**: README.md and CONTRIBUTING.md

---

**Happy configuration scanning!** 🏥
