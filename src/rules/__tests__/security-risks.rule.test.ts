/**
 * Tests for security risks rule
 */

import { SecurityRisksRule } from "../security-risks.rule";
import { ParsedConfig } from "../../types";

describe("SecurityRisksRule", () => {
  const rule = new SecurityRisksRule();

  it("should detect insecure CORS configuration", () => {
    const config: ParsedConfig = {
      type: "json",
      file: "config.json",
      data: { cors: "*" },
      raw: "{}",
    };

    const issues = rule.check(config);
    expect(issues.length).toBeGreaterThan(0);
    expect(issues[0].severity).toBe("critical");
    expect(issues[0].message).toContain("CORS");
  });

  it("should detect hardcoded API keys", () => {
    const config: ParsedConfig = {
      type: "env",
      file: "test.env",
      data: { api_key: "sk-1234567890abcdefghijklmnopqrstuv" },
      raw: "",
    };

    const issues = rule.check(config);
    expect(issues.length).toBeGreaterThan(0);
    expect(issues[0].severity).toBe("critical");
  });

  it("should detect insecure database URLs", () => {
    const config: ParsedConfig = {
      type: "env",
      file: "test.env",
      data: { database_url: "http://localhost:5432/mydb" },
      raw: "",
    };

    const issues = rule.check(config);
    expect(issues.length).toBeGreaterThan(0);
    expect(issues[0].severity).toBe("critical");
  });

  it("should not flag environment variable placeholders", () => {
    const config: ParsedConfig = {
      type: "env",
      file: "test.env",
      data: { api_key: "${API_KEY}" },
      raw: "",
    };

    const issues = rule.check(config);
    expect(issues).toHaveLength(0);
  });

  it("should allow secure protocols", () => {
    const config: ParsedConfig = {
      type: "env",
      file: "test.env",
      data: {
        database_url: "postgresql://host:5432/db",
        api_endpoint: "https://api.example.com",
      },
      raw: "",
    };

    const issues = rule.check(config);
    expect(issues).toHaveLength(0);
  });
});
