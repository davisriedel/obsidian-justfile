/**
 * Utilities for executing just recipes
 */

import type { ExecutionResult } from "@/types";
import { execAsync } from "@/utils/exec";

// Default timeout: 5 minutes
const DEFAULT_TIMEOUT = 5 * 60 * 1000;

/**
 * Execute a just recipe
 * @param recipeName - Name of the recipe to execute
 * @param parameters - Optional parameters to pass to the recipe
 * @param justfilePath - Path to the justfile
 * @param workingDir - Working directory for recipe execution (directory containing the justfile)
 * @param justExecutablePath - Path to the just executable
 * @param shellPath - Shell to use when executing recipes
 * @param pathEnvironment - PATH environment variable
 * @param timeout - Timeout in milliseconds (default: 5 minutes)
 * @returns Promise resolving to ExecutionResult
 */
export async function executeRecipe(
  recipeName: string,
  parameters: string[],
  justfilePath: string,
  workingDir: string,
  justExecutablePath: string,
  shellPath: string,
  pathEnvironment: string,
  timeout = DEFAULT_TIMEOUT
): Promise<ExecutionResult> {
  const startTime = Date.now();

  // Build command with proper escaping
  const escapedParams = parameters.map((p) => `"${p.replace(/"/g, '\\"')}"`);
  const paramsString = escapedParams.join(" ");

  const command = `${justExecutablePath} --justfile "${justfilePath}" --working-directory "${workingDir}" --shell ${shellPath} ${recipeName}${paramsString ? ` ${paramsString}` : ""}`;
  console.log(command);

  try {
    const { stdout, stderr } = await execAsync(command, pathEnvironment, {
      timeout,
      maxBuffer: 10 * 1024 * 1024, // 10MB buffer
    });

    const duration = Date.now() - startTime;

    return {
      exitCode: 0,
      stdout,
      stderr,
      duration,
    };
  } catch (error) {
    console.error(error);

    const duration = Date.now() - startTime;

    // Handle execution errors
    if (error instanceof Error) {
      // Check if it's a timeout error
      if ("killed" in error && error.killed) {
        return {
          exitCode: -1,
          stdout: "",
          stderr: "Command timed out",
          duration,
        };
      }

      // Handle execution errors with exit code
      if ("code" in error && typeof error.code === "number") {
        return {
          exitCode: error.code,
          stdout: "stdout" in error ? String(error.stdout) : "",
          stderr: "stderr" in error ? String(error.stderr) : error.message,
          duration,
        };
      }
    }

    // Unknown error
    return {
      exitCode: 1,
      stdout: "",
      stderr: error instanceof Error ? error.message : String(error),
      duration,
    };
  }
}
