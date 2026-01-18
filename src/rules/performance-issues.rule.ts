/**
 * Performance issues detection rule
 * Detects performance-related misconfigurations
 */

import { Rule, ParsedConfig, DiagnosticIssue } from "../types";

export class PerformanceIssuesRule implements Rule {
  name = "performance-issues";
  description =
    "Detects performance-related misconfigurations (caching, logging, compression, pools)";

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
      const stringValue = String(value).toLowerCase();
      const lowerKey = fullKey.toLowerCase();
      const numValue = Number(value);

      // Check for missing caching
      if (
        (lowerKey.includes("cache") &&
          (lowerKey.includes("enabled") || lowerKey.includes("enable"))) ||
        lowerKey === "cache"
      ) {
        if (
          stringValue === "false" ||
          stringValue === "0" ||
          stringValue === "no"
        ) {
          issues.push({
            severity: "info",
            file,
            rule: this.name,
            message: `Caching is disabled: ${fullKey}=${value}`,
            recommendation:
              "Enable caching to improve performance, especially for frequently accessed data.",
          });
        }
      }

      // Check for excessive logging levels
      if (
        lowerKey.includes("log") &&
        (lowerKey.includes("level") || lowerKey.includes("verbosity"))
      ) {
        const logLevel = stringValue;
        if (
          logLevel === "debug" ||
          logLevel === "trace" ||
          logLevel === "verbose"
        ) {
          issues.push({
            severity: "info",
            file,
            rule: this.name,
            message: `Verbose logging enabled: ${fullKey}=${value}`,
            recommendation:
              "Use info or warn level in production to reduce I/O overhead.",
          });
        }
      }

      // Check for disabled compression
      if (
        (lowerKey.includes("compress") || lowerKey.includes("gzip")) &&
        (lowerKey.includes("enabled") || lowerKey.includes("enable"))
      ) {
        if (
          stringValue === "false" ||
          stringValue === "0" ||
          stringValue === "no"
        ) {
          issues.push({
            severity: "info",
            file,
            rule: this.name,
            message: `Compression is disabled: ${fullKey}=${value}`,
            recommendation:
              "Enable compression (gzip/brotli) to reduce bandwidth usage.",
          });
        }
      }

      // Check for unbounded connection pools
      if (
        (lowerKey.includes("pool") || lowerKey.includes("connection")) &&
        (lowerKey.includes("size") ||
          lowerKey.includes("max") ||
          lowerKey.includes("limit"))
      ) {
        if (
          numValue === 0 ||
          numValue === -1 ||
          stringValue === "unlimited" ||
          stringValue === "none"
        ) {
          issues.push({
            severity: "warning",
            file,
            rule: this.name,
            message: `Unbounded connection pool: ${fullKey}=${value}`,
            recommendation:
              "Set a reasonable maximum limit for connection pools to prevent resource exhaustion.",
          });
        }
      }

      // Check for very high timeout values
      if (
        (lowerKey.includes("timeout") || lowerKey.includes("ttl")) &&
        !lowerKey.includes("enabled")
      ) {
        // Values in seconds; warn if > 1 hour (3600s)
        if (numValue > 3600 && numValue < 1000000) {
          // Avoid flagging invalid values
          issues.push({
            severity: "info",
            file,
            rule: this.name,
            message: `Very high timeout value: ${fullKey}=${value}`,
            recommendation: `Consider reducing ${fullKey} to prevent long-hanging connections. Current value is ${numValue}s (${Math.round(numValue / 3600)}h).`,
          });
        }
      }

      // Check for disabled keep-alive
      if (
        (lowerKey.includes("keep") ||
          lowerKey.includes("keepalive") ||
          lowerKey.includes("persistent")) &&
        (lowerKey.includes("enabled") || lowerKey.includes("enable"))
      ) {
        if (
          stringValue === "false" ||
          stringValue === "0" ||
          stringValue === "no"
        ) {
          issues.push({
            severity: "info",
            file,
            rule: this.name,
            message: `Keep-alive is disabled: ${fullKey}=${value}`,
            recommendation:
              "Enable keep-alive to reuse connections and improve throughput.",
          });
        }
      }

      // Recursively check nested objects
      if (typeof value === "object" && value !== null) {
        this.flattenAndCheck(value, fullKey, issues, file);
      }
    }
  }
}
