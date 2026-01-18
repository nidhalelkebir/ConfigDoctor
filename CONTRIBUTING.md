# Contributing to ConfigDoctor

Thank you for your interest in contributing! This document provides guidelines and information for developers who want to improve ConfigDoctor.

## Getting Started

### Prerequisites

- Node.js 18+
- npm or yarn
- Git
- Basic knowledge of TypeScript

### Setting Up Development Environment

```bash
# Clone the repository
git clone https://github.com/yourusername/configdoctor.git
cd configdoctor

# Install dependencies
npm install

# Build the project
npm run build

# Run tests
npm test
```

## Code Quality

### Style Guide

- **Language**: TypeScript
- **Formatting**: Prettier (run `npm run format`)
- **Linting**: ESLint (run `npm run lint`)
- **Naming**:
  - Classes: PascalCase (e.g., `MissingVariablesRule`)
  - Functions: camelCase (e.g., `parseEnvFile`)
  - Constants: UPPER_SNAKE_CASE
  - Private methods: camelCase with `_` prefix (optional)

### Writing Comments

- Use `/** ... */` for public API documentation
- Use `//` for inline logic explanations
- Keep comments concise and meaningful
- Update comments when code changes

Example:
```typescript
/**
 * Parses environment variable file format
 * @param filePath - Path to the .env file
 * @param content - Raw file content
 * @returns Parsed configuration object
 */
function parseEnvFile(filePath: string, content: string): ParsedConfig {
  // Implementation
}
```

## Creating New Rules

Rules are the core of ConfigDoctor. When adding a rule:

### 1. Create the Rule File

Location: `src/rules/my-rule.rule.ts`

```typescript
import { Rule, ParsedConfig, DiagnosticIssue } from "../types";

export class MyCustomRule implements Rule {
  name = "my-custom-check";
  description = "Detects my custom configuration issue";

  check(config: ParsedConfig): DiagnosticIssue[] {
    const issues: DiagnosticIssue[] = [];

    // Your detection logic
    // Iterate through config.data and build DiagnosticIssue array

    return issues;
  }
}
```

### 2. Follow Rule Writing Best Practices

- **Be Specific**: Each rule should check for one specific type of issue
- **Minimize False Positives**: Only flag real problems
- **Provide Actionable Advice**: Recommendation should tell users how to fix it
- **Test with Multiple Formats**: Ensure your rule works with .env, .json, .yaml, .ini
- **Handle Nested Objects**: Use recursive helpers for nested configs
- **Normalize Comparisons**: Convert to lowercase for case-insensitive checks

### 3. Add Comprehensive Tests

Create `src/rules/__tests__/my-rule.rule.test.ts`:

```typescript
import { MyCustomRule } from "../my-rule.rule";
import { ParsedConfig } from "../../types";

describe("MyCustomRule", () => {
  const rule = new MyCustomRule();

  it("should detect the issue", () => {
    const config: ParsedConfig = {
      type: "env",
      file: "test.env",
      data: {
        problematicKey: "badValue",
      },
      raw: "problematicKey=badValue",
    };

    const issues = rule.check(config);
    expect(issues).toHaveLength(1);
    expect(issues[0].severity).toBe("warning");
  });

  it("should not flag valid configurations", () => {
    const config: ParsedConfig = {
      type: "env",
      file: "test.env",
      data: {
        normalKey: "goodValue",
      },
      raw: "normalKey=goodValue",
    };

    const issues = rule.check(config);
    expect(issues).toHaveLength(0);
  });
});
```

### 4. Register the Rule

Update `src/rules/engine.ts`:

```typescript
import { MyCustomRule } from "./my-rule.rule";

constructor() {
  this.rules = [
    new MissingVariablesRule(),
    new BadDefaultsRule(),
    new SecurityRisksRule(),
    new PerformanceIssuesRule(),
    new MyCustomRule(), // Add here
  ];
}
```

### 5. Update Documentation

Add your rule to the README.md under the appropriate severity section.

## Severity Levels

Choose the appropriate severity for your rule:

- **Critical** (`critical`): Security issues, missing secrets, hardcoded credentials
- **Warning** (`warning`): Configuration mistakes that could cause problems
- **Info** (`info`): Optimization suggestions and best practices

## Testing

### Run All Tests

```bash
npm test
```

### Run Specific Test File

```bash
npm test -- my-rule.rule.test.ts
```

### Test Coverage

```bash
npm test -- --coverage
```

Aim for >80% coverage for new code.

## Adding New File Format Support

To add support for a new file format:

1. Create a parser in `src/parsers/myformat.parser.ts`
2. Implement the parsing logic
3. Update `src/parsers/index.ts` to recognize the format
4. Add tests for the parser
5. Update README.md with supported formats

## Documentation

When making changes:

- Update README.md for user-facing changes
- Update this CONTRIBUTING.md for process changes
- Add JSDoc comments to public APIs
- Update code examples if behavior changes

## Pull Request Process

1. **Fork and Branch**: Create a feature branch from `main`
   ```bash
   git checkout -b feature/your-feature-name
   ```

2. **Develop**: Make your changes with clear, focused commits
   ```bash
   git commit -m "Add rule to detect X issue"
   ```

3. **Test Locally**: Ensure all tests pass
   ```bash
   npm run lint
   npm run format
   npm test
   npm run build
   ```

4. **Push**: Push your branch to your fork
   ```bash
   git push origin feature/your-feature-name
   ```

5. **Create PR**: Submit a Pull Request with:
   - Clear title (e.g., "Add support for TOML files")
   - Detailed description of changes
   - Reference any related issues
   - Screenshot or example output if applicable

## Commit Message Guidelines

Follow conventional commits:

```
<type>(<scope>): <subject>

<body>

<footer>
```

Types:
- `feat`: New feature
- `fix`: Bug fix
- `docs`: Documentation
- `test`: Tests
- `refactor`: Code refactoring
- `perf`: Performance improvement
- `chore`: Build, dependencies

Examples:
```
feat(rules): add TOML file format parser
fix(security-risks): reduce false positives for URLs
docs: update rule documentation
test(missing-variables): add edge case tests
```

## Reporting Issues

When reporting bugs:

1. **Title**: Clear, concise description
2. **Reproduction**: Steps to reproduce the issue
3. **Expected**: What should happen
4. **Actual**: What actually happened
5. **Environment**: OS, Node version, ConfigDoctor version
6. **Config Sample**: Minimal example that triggers the issue (sanitize secrets)

Example:
```
Title: False positive in bad-defaults rule for numeric strings

Reproduction:
1. Create .env with TIMEOUT=3600
2. Run configdoctor scan .

Expected:
No issues reported for TIMEOUT=3600

Actual:
Warning: Very high timeout value

Config:
TIMEOUT=3600

Environment:
- OS: macOS 13.0
- Node: v18.12.0
- ConfigDoctor: v1.0.0
```

## Performance Considerations

When writing rules or parsers:

- **Avoid Regex Hell**: Keep regex patterns simple and tested
- **Cache Results**: Don't recompute the same values
- **Lazy Evaluation**: Process only what's needed
- **Large Files**: Test with large config files (1MB+)

## Questions?

- Open a GitHub Discussion
- Check existing issues and PRs
- Read the Architecture section in README.md

Thank you for contributing to ConfigDoctor! 🎉
