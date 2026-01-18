/**
 * Tests for environment file parser
 */

import { parseEnvFile } from "../env.parser";

describe("parseEnvFile", () => {
  it("should parse simple key=value pairs", () => {
    const content = "API_KEY=secret123\nDATABASE_URL=postgres://localhost";
    const result = parseEnvFile("test.env", content);

    expect(result.type).toBe("env");
    expect(result.data.API_KEY).toBe("secret123");
    expect(result.data.DATABASE_URL).toBe("postgres://localhost");
  });

  it("should ignore comments", () => {
    const content = "# This is a comment\nAPI_KEY=value\n# Another comment";
    const result = parseEnvFile("test.env", content);

    expect(result.data.API_KEY).toBe("value");
    expect(Object.keys(result.data)).toHaveLength(1);
  });

  it("should handle quoted values", () => {
    const content = 'NAME="John Doe"\nPASSWORD=\'secret\'';
    const result = parseEnvFile("test.env", content);

    expect(result.data.NAME).toBe("John Doe");
    expect(result.data.PASSWORD).toBe("secret");
  });

  it("should skip empty lines", () => {
    const content = "KEY1=value1\n\n\nKEY2=value2";
    const result = parseEnvFile("test.env", content);

    expect(Object.keys(result.data)).toHaveLength(2);
  });

  it("should handle values with special characters", () => {
    const content = "DATABASE_URL=postgresql://user:pass@host:5432/db";
    const result = parseEnvFile("test.env", content);

    expect(result.data.DATABASE_URL).toBe("postgresql://user:pass@host:5432/db");
  });
});
