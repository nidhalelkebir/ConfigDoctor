/**
 * Tests for bad defaults rule
 */

import { BadDefaultsRule } from "../bad-defaults.rule";
import { ParsedConfig } from "../../types";

describe("BadDefaultsRule", () => {
  const rule = new BadDefaultsRule();

  it("should detect DEBUG=true", () => {
    const config: ParsedConfig = {
      type: "env",
      file: "test.env",
      data: { DEBUG: "true" },
      raw: "DEBUG=true",
    };

    const issues = rule.check(config);
    expect(issues).toHaveLength(1);
    expect(issues[0].severity).toBe("warning");
    expect(issues[0].message).toContain("Debug mode");
  });

  it("should detect weak passwords", () => {
    const config: ParsedConfig = {
      type: "json",
      file: "config.json",
      data: { database_password: "admin" },
      raw: "{}",
    };

    const issues = rule.check(config);
    expect(issues).toHaveLength(1);
    expect(issues[0].severity).toBe("critical");
  });

  it("should detect empty secrets", () => {
    const config: ParsedConfig = {
      type: "env",
      file: "test.env",
      data: { API_KEY: "" },
      raw: "API_KEY=",
    };

    const issues = rule.check(config);
    expect(issues).toHaveLength(1);
    expect(issues[0].severity).toBe("critical");
  });

  it("should not flag valid configurations", () => {
    const config: ParsedConfig = {
      type: "env",
      file: "test.env",
      data: {
        DEBUG: "false",
        DATABASE_PASSWORD: "MySecurePass!@#2024",
        API_KEY: "sk-1234567890abcdef",
      },
      raw: "",
    };

    const issues = rule.check(config);
    expect(issues).toHaveLength(0);
  });

  it("should work with nested objects", () => {
    const config: ParsedConfig = {
      type: "json",
      file: "config.json",
      data: {
        database: {
          credentials: {
            password: "password",
          },
        },
      },
      raw: "{}",
    };

    const issues = rule.check(config);
    expect(issues.some((i) => i.severity === "critical")).toBe(true);
  });
});
