/**
 * Configuration scanner - main scanning logic
 */

import * as fs from "fs";
import * as path from "path";
import { ConfigParser } from "./parsers";
import { RuleEngine } from "./rules";
import { ScanResult, DiagnosticIssue } from "./types";

export class ConfigScanner {
  private ruleEngine: RuleEngine;

  constructor() {
    this.ruleEngine = new RuleEngine();
  }

  /**
   * Scan a directory or file for configuration issues
   */
  scan(targetPath: string): ScanResult {
    const results: ScanResult = {
      timestamp: new Date(),
      scannedFiles: [],
      issues: [],
      summary: {
        critical: 0,
        warning: 0,
        info: 0,
        total: 0,
      },
    };

    const configFiles = this.findConfigFiles(targetPath);

    for (const filePath of configFiles) {
      results.scannedFiles.push(filePath);

      const config = ConfigParser.parse(filePath);
      if (!config) {
        console.error(`Failed to parse: ${filePath}`);
        continue;
      }

      const issues = this.ruleEngine.evaluate(config);
      results.issues.push(...issues);
    }

    // Calculate summary
    results.summary.critical = results.issues.filter(
      (i) => i.severity === "critical"
    ).length;
    results.summary.warning = results.issues.filter(
      (i) => i.severity === "warning"
    ).length;
    results.summary.info = results.issues.filter(
      (i) => i.severity === "info"
    ).length;
    results.summary.total = results.issues.length;

    // Sort issues by severity then by file
    results.issues.sort((a, b) => {
      const severityOrder = { critical: 0, warning: 1, info: 2 };
      const severityCmp =
        severityOrder[a.severity] - severityOrder[b.severity];
      if (severityCmp !== 0) return severityCmp;
      return a.file.localeCompare(b.file);
    });

    return results;
  }

  /**
   * Find all config files in a directory or return a single file
   */
  private findConfigFiles(targetPath: string): string[] {
    const files: string[] = [];
    const absolutePath = path.resolve(targetPath);

    if (!fs.existsSync(absolutePath)) {
      console.error(`Path not found: ${absolutePath}`);
      return files;
    }

    const stats = fs.statSync(absolutePath);

    if (stats.isFile()) {
      // Single file
      if (ConfigParser.isConfigFile(absolutePath)) {
        files.push(absolutePath);
      }
    } else if (stats.isDirectory()) {
      // Directory - recursively find config files
      this.walkDirectory(absolutePath, files);
    }

    return files;
  }

  /**
   * Recursively walk directory to find config files
   */
  private walkDirectory(dirPath: string, files: string[]): void {
    try {
      const entries = fs.readdirSync(dirPath, { withFileTypes: true });

      for (const entry of entries) {
        // Skip hidden files and common ignore patterns
        if (
          entry.name.startsWith(".") ||
          entry.name === "node_modules" ||
          entry.name === "dist" ||
          entry.name === "build"
        ) {
          continue;
        }

        const fullPath = path.join(dirPath, entry.name);

        if (entry.isDirectory()) {
          this.walkDirectory(fullPath, files);
        } else if (entry.isFile()) {
          if (ConfigParser.isConfigFile(fullPath)) {
            files.push(fullPath);
          }
        }
      }
    } catch (error) {
      // Skip directories we can't read
    }
  }
}
