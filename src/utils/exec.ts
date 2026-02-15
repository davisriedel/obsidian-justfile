/**
 * Shared exec utilities for Electron/Obsidian environment
 */

// biome-ignore lint/style/useNodejsImportProtocol: obsidian does not know node prefixed imports
import { exec } from "child_process";

/**
 * Promisified version of exec for use in Electron environment
 * Note: We can't use util.promisify here because it doesn't work in Electron
 */
export function execAsync(
  command: string,
  pathEnvironment: string,
  options?: { timeout?: number; maxBuffer?: number }
): Promise<{ stdout: string; stderr: string }> {
  return new Promise((resolve, reject) => {
    exec(
      command,
      {
        ...options,
        env: { PATH: pathEnvironment },
      },
      (error, stdout, stderr) => {
        if (error) {
          reject(Object.assign(error, { stdout, stderr }));
        } else {
          resolve({ stdout: stdout as string, stderr: stderr as string });
        }
      }
    );
  });
}
