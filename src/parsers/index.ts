/**
 * Configuration file parser factory
 */

import * as fs from "fs";
import * as path from "path";
import { ParsedConfig } from "../types";
import { parseEnvFile } from "./env.parser";
import { parseJsonFile } from "./json.parser";
import { parseYamlFile } from "./yaml.parser";
import { parseIniFile } from "./ini.parser";

export class ConfigParser {
  static parse(filePath: string): ParsedConfig | null {
    if (!fs.existsSync(filePath)) {
      return null;
    }

    const ext = path.extname(filePath).toLowerCase();
    const baseName = path.basename(filePath).toLowerCase();
    const content = fs.readFileSync(filePath, "utf-8");

    try {
      if (baseName.endsWith(".env") || ext === ".env") {
        return parseEnvFile(filePath, content);
      } else if (ext === ".json") {
        return parseJsonFile(filePath, content);
      } else if (ext === ".yaml" || ext === ".yml") {
        return parseYamlFile(filePath, content);
      } else if (ext === ".ini") {
        return parseIniFile(filePath, content);
      }
    } catch (error) {
      console.error(`Error parsing ${filePath}:`, error);
      return null;
    }

    return null;
  }

  static isConfigFile(filePath: string): boolean {
    const ext = path.extname(filePath).toLowerCase();
    const baseName = path.basename(filePath).toLowerCase();

    return (
      baseName.endsWith(".env") ||
      ext === ".json" ||
      ext === ".yaml" ||
      ext === ".yml" ||
      ext === ".ini"
    );
  }
}
