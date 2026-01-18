/**
 * JSON reporter - outputs diagnostic results in JSON format
 */

import { ScanResult } from "../types";

export class JsonReporter {
  static report(result: ScanResult): void {
    console.log(JSON.stringify(result, null, 2));
  }
}
