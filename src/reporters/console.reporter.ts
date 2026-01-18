/**
 * Console reporter - formats and displays diagnostics with colors
 */

import chalk from "chalk";
import { DiagnosticIssue, ScanResult } from "../types";

export class ConsoleReporter {
  static report(result: ScanResult, strict: boolean = false): void {
    console.log("\n" + chalk.bold("ConfigDoctor Scan Results") + "\n");

    // Group issues by severity
    const critical = result.issues.filter((i) => i.severity === "critical");
    const warnings = result.issues.filter((i) => i.severity === "warning");
    const infos = result.issues.filter((i) => i.severity === "info");

    // Report by severity
    if (critical.length > 0) {
      console.log(chalk.red.bold("❌ CRITICAL ISSUES (" + critical.length + ")"));
      this.reportIssues(critical);
      console.log();
    }

    if (warnings.length > 0) {
      console.log(chalk.yellow.bold("⚠  WARNING ISSUES (" + warnings.length + ")"));
      this.reportIssues(warnings);
      console.log();
    }

    if (infos.length > 0) {
      console.log(chalk.blue.bold("ℹ  INFO ISSUES (" + infos.length + ")"));
      this.reportIssues(infos);
      console.log();
    }

    // Summary
    console.log(chalk.bold("Summary"));
    console.log("--------");
    console.log(
      `Total files scanned: ${chalk.cyan(String(result.scannedFiles.length))}`
    );
    console.log(
      `Critical issues: ${critical.length > 0 ? chalk.red(String(critical.length)) : chalk.green("0")}`
    );
    console.log(
      `Warnings: ${warnings.length > 0 ? chalk.yellow(String(warnings.length)) : chalk.green("0")}`
    );
    console.log(
      `Info: ${infos.length > 0 ? chalk.blue(String(infos.length)) : chalk.green("0")}`
    );
    console.log(`Total: ${chalk.bold(String(result.summary.total))}`);
    console.log();

    // Status
    if (result.issues.length === 0) {
      console.log(chalk.green.bold("✓ All checks passed! Configuration looks good."));
    } else if (critical.length > 0) {
      console.log(chalk.red.bold("✗ Critical issues found. Please fix them before deploying."));
    } else if (warnings.length > 0 && strict) {
      console.log(chalk.yellow.bold("✗ Warnings found. Use --strict mode to enforce."));
    } else {
      console.log(chalk.yellow.bold("⚠  Some issues found. Please review recommendations."));
    }

    console.log();
  }

  private static reportIssues(issues: DiagnosticIssue[]): void {
    for (const issue of issues) {
      const location =
        issue.line !== undefined
          ? `${issue.file}:${issue.line}`
          : issue.file;

      console.log(`\n  ${chalk.bold(location)}`);
      console.log(`  Rule: ${chalk.cyan(issue.rule)}`);
      console.log(`  Message: ${issue.message}`);
      console.log(`  Recommendation: ${chalk.gray(issue.recommendation)}`);
    }
  }
}
