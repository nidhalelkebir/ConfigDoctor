/**
 * INI file parser
 */

import { ParsedConfig } from "../types";

export function parseIniFile(filePath: string, content: string): ParsedConfig {
  const data: Record<string, any> = {};
  let currentSection = "";
  const lines = content.split("\n");

  for (const line of lines) {
    const trimmed = line.trim();

    // Skip empty lines and comments
    if (!trimmed || trimmed.startsWith(";") || trimmed.startsWith("#")) {
      continue;
    }

    // Handle sections [section_name]
    if (trimmed.startsWith("[") && trimmed.endsWith("]")) {
      currentSection = trimmed.slice(1, -1).trim();
      data[currentSection] = {};
      continue;
    }

    // Handle key=value pairs
    const eqIndex = trimmed.indexOf("=");
    if (eqIndex !== -1) {
      const key = trimmed.substring(0, eqIndex).trim();
      let value = trimmed.substring(eqIndex + 1).trim();

      // Remove surrounding quotes if present
      if (
        (value.startsWith('"') && value.endsWith('"')) ||
        (value.startsWith("'") && value.endsWith("'"))
      ) {
        value = value.slice(1, -1);
      }

      if (currentSection) {
        if (typeof data[currentSection] !== "object") {
          data[currentSection] = {};
        }
        (data[currentSection] as Record<string, string>)[key] = value;
      } else {
        data[key] = value;
      }
    }
  }

  return {
    type: "ini",
    file: filePath,
    data,
    raw: content,
  };
}
