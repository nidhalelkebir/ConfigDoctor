/**
 * JSON file parser
 */

import { ParsedConfig } from "../types";

export function parseJsonFile(filePath: string, content: string): ParsedConfig {
  const data = JSON.parse(content);

  return {
    type: "json",
    file: filePath,
    data: typeof data === "object" ? data : { value: data },
    raw: content,
  };
}
