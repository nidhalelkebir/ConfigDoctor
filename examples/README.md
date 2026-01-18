# ConfigDoctor Examples

This directory contains example configuration files that demonstrate both problematic and correct configurations that ConfigDoctor can analyze.

## Files Included

### Bad Examples (Will trigger warnings/errors)
- `bad.env` - Example with security and configuration issues
- `bad-config.json` - JSON config with problems
- `bad-config.yaml` - YAML with misconfigurations

### Good Examples (Should pass cleanly)
- `good.env` - Properly configured environment file
- `good-config.json` - Secure JSON configuration
- `good-config.yaml` - Well-configured YAML

## How to Use

### Scan the Bad Examples

```bash
configdoctor scan examples/bad.env
```

You should see multiple warnings and critical issues reported.

### Scan the Good Examples

```bash
configdoctor scan examples/good.env
```

Should report clean or minimal info-level suggestions.

### Scan All Examples

```bash
configdoctor scan examples/
```

ConfigDoctor will recursively find and scan all configuration files.

## What to Expect

When you run ConfigDoctor on these examples, you'll see:
- Security risks being flagged
- Missing environment variables identified
- Bad defaults highlighted
- Performance suggestions provided

Use these as templates to understand what ConfigDoctor looks for in your own configs!
