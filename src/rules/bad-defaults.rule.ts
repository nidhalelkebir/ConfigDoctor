/**
 * Bad defaults detection rule
 * Detects dangerous default values in configurations
 */

import { Rule, ParsedConfig, DiagnosticIssue } from "../types";

const BAD_PASSWORD_VALUES = [
  "admin",
  "password",
  "123456",
  "12345",
  "1234",
  "123",
  "changeme",
  "change_me",
  "test",
  "temp",
];

const DEBUG_KEYS = ["debug", "debug_mode", "debug_enabled", "dev_mode"];

const DANGEROUS_DEFAULT_VALUES = ["", "null", "undefined", "none"];

export class BadDefaultsRule implements Rule {
  name = "bad-defaults";
  description = "Detects bad or dangerous default values in configurations";

  check(config: ParsedConfig): DiagnosticIssue[] {
    const issues: DiagnosticIssue[] = [];

    this.flattenAndCheck(config.data, "", issues, config.file);

    return issues;
  }

  private flattenAndCheck(
    obj: any,
    prefix: string,
    issues: DiagnosticIssue[],
    file: string
  ): void {
    if (!obj || typeof obj !== "object") {
      return;
    }

    for (const [key, value] of Object.entries(obj)) {
      const fullKey = prefix ? `${prefix}.${key}` : key;
      const stringValue = String(value);
      const stringValueLower = stringValue.toLowerCase();

      // Skip if it's a placeholder (environment variable reference)
      if (stringValue.startsWith("${") || stringValue.startsWith("$")) {
        // Don't skip recursive check for nested objects
        if (typeof value === "object" && value !== null) {
          this.flattenAndCheck(value, fullKey, issues, file);
        }
        continue;
      }

      // Check for DEBUG=true in production-like contexts
      if (
        DEBUG_KEYS.some((dk) => fullKey.toLowerCase().includes(dk)) &&
        (stringValueLower === "true" || stringValueLower === "1" || stringValueLower === "yes")
      ) {
        issues.push({
          severity: "warning",
          file,
          rule: this.name,
          message: `Debug mode is enabled: ${fullKey}=${value}`,
          recommendation:
            "Disable debug mode in production environments. Set to false or remove.",
        });
      }

      // Check for default passwords
      if (
        BAD_PASSWORD_VALUES.some(
          (pw) =>
            stringValueLower === pw ||
            (stringValueLower.includes("password") &&
              stringValueLower.includes(pw.replace(/[^a-z0-9]/g, "")))
        )
      ) {
        const keyName = fullKey.toLowerCase();
        if (
          keyName.includes("password") ||
          keyName.includes("pwd") ||
          keyName.includes("secret")
        ) {
          issues.push({
            severity: "critical",
            file,
            rule: this.name,
            message: `Weak default password detected: ${fullKey}=${value}`,
            recommendation:
              "Use a strong, unique password. Never use default or weak credentials.",
          });
        }
      }

      // Check for empty secrets
      if (
        DANGEROUS_DEFAULT_VALUES.includes(stringValueLower) &&
        (fullKey.toLowerCase().includes("password") ||
          fullKey.toLowerCase().includes("secret") ||
          fullKey.toLowerCase().includes("api_key") ||
          fullKey.toLowerCase().includes("token"))
      ) {
        issues.push({
          severity: "critical",
          file,
          rule: this.name,
          message: `Empty or null secret value: ${fullKey}=${value}`,
          recommendation: `Provide a non-empty value for ${fullKey}.`,
        });
      }

      // Recursively check nested objects
      if (typeof value === "object" && value !== null) {
        this.flattenAndCheck(value, fullKey, issues, file);
      }
    }
  }
}
