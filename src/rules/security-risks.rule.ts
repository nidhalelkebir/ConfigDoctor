/**
 * Security risks detection rule
 * Detects hardcoded secrets, insecure configurations, and CORS issues
 */

import { Rule, ParsedConfig, DiagnosticIssue } from "../types";

const SECRET_PATTERNS = [
  /^[a-z0-9]{32,}$/i, // Long hex strings (API keys, tokens)
  /^sk-[a-zA-Z0-9]{20,}/, // OpenAI-style secret keys
  /^aws[a-z0-9]{32,}$/i, // AWS keys
];

const SECRET_KEY_NAMES = [
  "apikey",
  "api_key",
  "secret",
  "private_key",
  "password",
  "token",
  "auth_token",
  "bearer",
  "ssh_key",
  "db_password",
  "database_password",
  "db_user",
  "database_url",
  "redis_url",
  "mongodb_url",
];

const INSECURE_PROTOCOLS = ["http://", "ws://"];
const SECURE_PROTOCOLS = ["https://", "wss://"];

export class SecurityRisksRule implements Rule {
  name = "security-risks";
  description =
    "Detects hardcoded secrets, insecure configurations, and CORS issues";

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
      const lowerKey = fullKey.toLowerCase();
      const lowerValue = stringValue.toLowerCase();

      // Check for hardcoded secrets
      if (
        SECRET_KEY_NAMES.some((sn) => lowerKey.includes(sn)) &&
        stringValue.trim().length > 0 &&
        !this.isPlaceholder(stringValue)
      ) {
        // Avoid false positives for URLs
        if (
          !lowerValue.startsWith("http") &&
          !lowerValue.startsWith("${") &&
          !lowerValue.includes(":")
        ) {
          issues.push({
            severity: "critical",
            file,
            rule: this.name,
            message: `Potential hardcoded secret: ${fullKey}`,
            recommendation:
              "Use environment variables or a secrets manager instead of hardcoding secrets.",
          });
        }
      }

      // Check for insecure URLs (for database connections, external APIs, etc)
      if (
        (lowerKey.includes("url") ||
          lowerKey.includes("host") ||
          lowerKey.includes("endpoint")) &&
        INSECURE_PROTOCOLS.some((proto) => lowerValue.startsWith(proto))
      ) {
        const isDbUrl =
          lowerKey.includes("database") ||
          lowerKey.includes("mongo") ||
          lowerKey.includes("redis");

        issues.push({
          severity: isDbUrl ? "critical" : "warning",
          file,
          rule: this.name,
          message: `Insecure protocol in ${fullKey}: ${stringValue}`,
          recommendation: `Use HTTPS/WSS instead of HTTP/WS for ${fullKey}`,
        });
      }

      // Check for CORS misconfiguration
      if (
        (lowerKey.includes("cors") || lowerKey.includes("origin")) &&
        !lowerKey.includes("enabled") && // Don't flag "enabled" property
        (lowerValue === "*" || lowerValue === "true" || lowerValue.includes("*"))
      ) {
        issues.push({
          severity: "critical",
          file,
          rule: this.name,
          message: `Insecure CORS configuration: ${fullKey}=${stringValue}`,
          recommendation:
            "Specify allowed origins explicitly instead of using wildcards.",
        });
      }

      // Check for ALLOW_ALL patterns
      if (
        lowerValue === "true" &&
        (lowerKey.includes("allow_all") ||
          lowerKey.includes("allowall") ||
          lowerKey.includes("allow_any"))
      ) {
        issues.push({
          severity: "critical",
          file,
          rule: this.name,
          message: `Overly permissive setting: ${fullKey}=${stringValue}`,
          recommendation: `Restrict access for ${fullKey} to specific trusted sources.`,
        });
      }

      // Recursively check nested objects
      if (typeof value === "object" && value !== null) {
        this.flattenAndCheck(value, fullKey, issues, file);
      }
    }
  }

  private isPlaceholder(value: string): boolean {
    const lowerValue = value.toLowerCase();
    return (
      value.startsWith("${") ||
      value.startsWith("$") ||
      lowerValue === "your_" ||
      lowerValue.includes("<") ||
      lowerValue.includes(">") ||
      lowerValue === "xxx" ||
      lowerValue === "yyy" ||
      lowerValue === "zzz"
    );
  }
}
