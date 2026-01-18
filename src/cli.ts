#!/usr/bin/env node

/**
 * ConfigDoctor CLI - Main entry point
 */

import * as fs from "fs";
import { ConfigScanner } from "./scanner";
import { ConsoleReporter, JsonReporter } from "./reporters";

interface CliOptions {
  format: "console" | "json";
  strict: boolean;
  path: string;
}

function parseArgs(): CliOptions {
  const args = process.argv.slice(2);

  const options: CliOptions = {
    format: "console",
    strict: false,
    path: ".",
  };

  for (let i = 0; i < args.length; i++) {
    const arg = args[i];

    if (arg === "scan") {
      // Next argument is the path
      if (i + 1 < args.length && !args[i + 1].startsWith("--")) {
        options.path = args[i + 1];
        i++;
      }
    } else if (arg === "--format") {
      if (i + 1 < args.length) {
        options.format = args[i + 1] as "console" | "json";
        i++;
      }
    } else if (arg === "--strict") {
      options.strict = true;
    } else if (arg === "--help" || arg === "-h") {
      printHelp();
      process.exit(0);
    } else if (arg === "--version" || arg === "-v") {
      printVersion();
      process.exit(0);
    }
  }

  return options;
}

function printHelp(): void {
  console.log(`
ConfigDoctor v1.0.0 - Configuration File Scanner

USAGE:
  configdoctor scan [PATH] [OPTIONS]

ARGUMENTS:
  PATH                  Path to scan (file or directory, default: current directory)

OPTIONS:
  --format <FORMAT>     Output format: console (default) or json
  --strict              Treat warnings as errors (exit with code 1)
  --help, -h            Show this help message
  --version, -v         Show version information

EXAMPLES:
  configdoctor scan .
  configdoctor scan ./backend
  configdoctor scan --format json
  configdoctor scan --strict

ABOUT:
  ConfigDoctor detects configuration problems using rule-based detection.
  Checks for missing variables, bad defaults, security risks, and performance issues.

For more information, visit: https://github.com/yourusername/configdoctor
`);
}

function printVersion(): void {
  const packageJson = JSON.parse(
    fs.readFileSync(__dirname + "/../package.json", "utf-8")
  );
  console.log(`ConfigDoctor v${packageJson.version}`);
}

async function main(): Promise<void> {
  try {
    const options = parseArgs();

    // Handle case where no subcommand is provided
    if (process.argv.length < 3) {
      printHelp();
      process.exit(0);
    }

    const scanner = new ConfigScanner();
    const result = scanner.scan(options.path);

    // Report results
    if (options.format === "json") {
      JsonReporter.report(result);
    } else {
      ConsoleReporter.report(result, options.strict);
    }

    // Exit with appropriate code
    if (result.summary.critical > 0) {
      process.exit(1);
    } else if (result.summary.warning > 0 && options.strict) {
      process.exit(1);
    } else {
      process.exit(0);
    }
  } catch (error) {
    console.error("ConfigDoctor Error:", error);
    process.exit(1);
  }
}

main();
