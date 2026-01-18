/**
 * Rule engine - evaluates all rules against config files
 */

import { Rule, ParsedConfig, DiagnosticIssue } from "../types";
import {
  MissingVariablesRule,
  BadDefaultsRule,
  SecurityRisksRule,
  PerformanceIssuesRule,
} from "./index";

export class RuleEngine {
  private rules: Rule[];

  constructor() {
    // Initialize all available rules
    this.rules = [
      new MissingVariablesRule(),
      new BadDefaultsRule(),
      new SecurityRisksRule(),
      new PerformanceIssuesRule(),
    ];
  }

  /**
   * Evaluate all rules against a configuration
   */
  evaluate(config: ParsedConfig): DiagnosticIssue[] {
    const issues: DiagnosticIssue[] = [];

    for (const rule of this.rules) {
      try {
        const ruleIssues = rule.check(config);
        issues.push(...ruleIssues);
      } catch (error) {
        console.error(`Error evaluating rule ${rule.name}:`, error);
      }
    }

    return issues;
  }

  /**
   * Get all available rules
   */
  getRules(): Rule[] {
    return this.rules;
  }
}
