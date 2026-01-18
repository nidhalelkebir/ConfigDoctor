/**
 * Core type definitions for ConfigDoctor
 */

export type Severity = "critical" | "warning" | "info";

export interface DiagnosticIssue {
  severity: Severity;
  file: string;
  line?: number;
  column?: number;
  rule: string;
  message: string;
  recommendation: string;
}

export interface ParsedConfig {
  type: "env" | "json" | "yaml" | "ini";
  file: string;
  data: Record<string, any>;
  raw: string;
}

export interface ScanResult {
  timestamp: Date;
  scannedFiles: string[];
  issues: DiagnosticIssue[];
  summary: {
    critical: number;
    warning: number;
    info: number;
    total: number;
  };
}

export interface Rule {
  name: string;
  description: string;
  check(config: ParsedConfig): DiagnosticIssue[];
}
