/**
 * Missing variables detection rule
 * Detects variables in .env.example but missing in .env
 */

import * as fs from "fs";
import * as path from "path";
import { Rule, ParsedConfig, DiagnosticIssue } from "../types";

export class MissingVariablesRule implements Rule {
  name = "missing-variables";
  description =
    "Detects environment variables present in .env.example but missing in .env";

  check(config: ParsedConfig): DiagnosticIssue[] {
    const issues: DiagnosticIssue[] = [];

    // Only apply to .env files
    if (!config.file.endsWith(".env") || config.file.endsWith(".example")) {
      return issues;
    }

    // Look for .env.example in the same directory
    const examplePath = config.file.replace(".env", ".env.example");

    if (!fs.existsSync(examplePath)) {
      return issues; // No example file, skip this check
    }

    try {
      const exampleContent = fs.readFileSync(examplePath, "utf-8");
      const exampleData = this.parseEnv(exampleContent);

      // Check which variables from example are missing in current config
      for (const key of Object.keys(exampleData)) {
        if (!(key in config.data)) {
          issues.push({
            severity: "warning",
            file: config.file,
            rule: this.name,
            message: `Missing environment variable: ${key}`,
            recommendation: `Add ${key} to your .env file. See .env.example for reference.`,
          });
        }
      }
    } catch (error) {
      // Silently ignore parsing errors in example file
    }

    return issues;
  }

  private parseEnv(content: string): Record<string, string> {
    const data: Record<string, string> = {};
    const lines = content.split("\n");

    for (const line of lines) {
      const trimmed = line.trim();
      if (!trimmed || trimmed.startsWith("#")) continue;

      const eqIndex = trimmed.indexOf("=");
      if (eqIndex !== -1) {
        const key = trimmed.substring(0, eqIndex).trim();
        data[key] = "";
      }
    }

    return data;
  }
}
