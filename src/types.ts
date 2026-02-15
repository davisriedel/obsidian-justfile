/**
 * Type definitions for the Obsidian Justfile plugin
 */

/**
 * Parameter structure from just --dump --dump-format json
 */
export interface JustParameter {
  name: string;
  default?: string;
  variadic: boolean;
}

/**
 * Recipe structure from just --dump --dump-format json
 */
export interface JustRecipe {
  name: string;
  parameters: JustParameter[];
  private: boolean;
  doc?: string;
  body: string[][];
  dependencies: { recipe: string; arguments: string[] }[];
  quiet: boolean;
  shebang: boolean;
}

/**
 * Root structure from just --dump --dump-format json
 */
export interface JustDump {
  recipes: Record<string, JustRecipe>;
  assignments: Record<string, unknown>;
  aliases: Record<string, string>;
  settings: Record<string, unknown>;
  warnings: string[];
}

/**
 * Simplified recipe data for internal use
 */
export interface Recipe {
  /** Recipe name */
  name: string;
  /** Recipe description (from doc comment) */
  description?: string;
  /** Required parameters */
  parameters: string[];
  /** Whether the recipe is private */
  isPrivate: boolean;
}

/**
 * Result of executing a just recipe
 */
export interface ExecutionResult {
  /** Exit code from the command */
  exitCode: number;
  /** Standard output */
  stdout: string;
  /** Standard error */
  stderr: string;
  /** Execution duration in milliseconds */
  duration: number;
}

/**
 * A justfile location with a label and path
 */
export interface JustfileLocation {
  /** Display label used to prefix commands (e.g. "vault") */
  label: string;
  /** Path to the justfile, relative to vault root or absolute */
  path: string;
}

/**
 * Plugin settings
 */
export interface JustfilePluginSettings {
  /** Path to the just executable (can be just 'just' or absolute path) */
  justExecutablePath: string;
  /** Shell to use when executing recipes */
  shellPath: string;
  /** PATH environment variable for command execution */
  pathEnvironment: string;
  /** List of justfile locations to scan for recipes */
  justfileLocations: JustfileLocation[];
}
