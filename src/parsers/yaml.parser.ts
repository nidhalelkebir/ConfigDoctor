/**
 * YAML file parser
 */

import * as yaml from "js-yaml";
import { ParsedConfig } from "../types";

export function parseYamlFile(filePath: string, content: string): ParsedConfig {
  const data = yaml.load(content);

  return {
    type: "yaml",
    file: filePath,
    data: typeof data === "object" && data !== null ? data : { value: data },
    raw: content,
  };
}
