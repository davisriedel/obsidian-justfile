/**
 * Utilities for scanning and parsing justfiles
 */

import { isAbsolute, join } from "node:path";
import type { JustDump, Recipe } from "@/types";
import { execAsync } from "@/utils/exec";

/**
 * Check if the just command is available in PATH
 * @param justExecutablePath - Path to the just executable
 * @param pathEnvironment - PATH environment variable
 * @returns Promise resolving to true if just is available, false otherwise
 */
export async function checkJustAvailable(
  justExecutablePath: string,
  pathEnvironment: string
): Promise<boolean> {
  try {
    await execAsync(`${justExecutablePath} --version`, pathEnvironment);
    return true;
  } catch {
    return false;
  }
}

/**
 * Resolve a justfile location path to an absolute path
 * @param vaultPath - Absolute path to the vault root
 * @param locationPath - Path from settings (relative to vault root, or absolute)
 * @returns Absolute path to the justfile
 */
export function resolveJustfilePath(
  vaultPath: string,
  locationPath: string
): string {
  if (isAbsolute(locationPath)) {
    return locationPath;
  }
  return join(vaultPath, locationPath);
}

/**
 * Scan the justfile and extract recipe information
 * @param justfilePath - Path to the justfile
 * @param vaultPath - Path to the vault root (for working directory)
 * @param justExecutablePath - Path to the just executable
 * @param pathEnvironment - PATH environment variable
 * @returns Promise resolving to array of recipes, or null if scan fails
 */
export async function scanJustfile(
  justfilePath: string,
  vaultPath: string,
  justExecutablePath: string,
  pathEnvironment: string
): Promise<Recipe[] | null> {
  try {
    const command = `${justExecutablePath} --dump --dump-format json --justfile "${justfilePath}" --working-directory "${vaultPath}"`;
    const { stdout } = await execAsync(command, pathEnvironment);

    const dump: JustDump = JSON.parse(stdout);
    return parseRecipes(dump);
  } catch (error) {
    console.error("Failed to scan justfile:", error);
    return null;
  }
}

/**
 * Parse recipes from just dump output
 * @param dump - The parsed JSON dump from just
 * @returns Array of Recipe objects, filtered to exclude private recipes
 */
export function parseRecipes(dump: JustDump): Recipe[] {
  const recipes: Recipe[] = [];

  for (const [name, recipeData] of Object.entries(dump.recipes)) {
    // Skip private recipes
    if (recipeData.private) {
      continue;
    }

    // Only include recipes with simple positional parameters
    // Skip recipes with variadic or optional parameters for simplicity
    const hasComplexParams = recipeData.parameters.some(
      (p) => p.variadic || p.default !== undefined
    );

    if (hasComplexParams) {
      console.log(
        `Skipping recipe "${name}" due to complex parameters (variadic or optional)`
      );
      continue;
    }

    const recipe: Recipe = {
      name,
      description: recipeData.doc,
      parameters: recipeData.parameters.map((p) => p.name),
      isPrivate: recipeData.private,
    };

    recipes.push(recipe);
  }

  // Sort recipes alphabetically
  recipes.sort((a, b) => a.name.localeCompare(b.name));

  return recipes;
}
