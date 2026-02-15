/**
 * Default settings with platform-specific values
 */

import type { JustfileLocation, JustfilePluginSettings } from "./types";

/**
 * Get default just executable path based on platform
 */
function getDefaultJustPath(): string {
  const platform = process.platform;

  if (platform === "win32") {
    return "just.exe";
  }
  // macOS, Linux, and others: let system find it in PATH
  return "just";
}

/**
 * Get default shell path based on platform
 */
function getDefaultShellPath(): string {
  const platform = process.platform;

  if (platform === "darwin" || platform === "linux") {
    // macOS/Linux: Use /bin/sh for maximum compatibility
    // /bin/sh is POSIX-compliant and exists on all Unix-like systems
    return "/bin/sh";
  }
  if (platform === "win32") {
    // Windows: Use PowerShell
    return "powershell.exe";
  }
  // Fallback for other platforms
  return "/bin/sh";
}

/**
 * Get default PATH environment based on platform
 */
function getDefaultPathEnvironment(): string {
  const platform = process.platform;

  if (platform === "darwin") {
    // macOS: Include common Homebrew paths for both architectures
    // Intel: /usr/local/bin
    // Apple Silicon: /opt/homebrew/bin
    return "/usr/local/bin:/opt/homebrew/bin:/usr/bin:/bin:/usr/sbin:/sbin";
  }
  if (platform === "linux") {
    // Linux: Standard paths plus common Linuxbrew location
    return "/usr/local/bin:/usr/bin:/bin:/home/linuxbrew/.linuxbrew/bin";
  }
  if (platform === "win32") {
    // Windows: System paths
    return "%SystemRoot%\\system32;%SystemRoot%;%SystemRoot%\\System32\\Wbem";
  }
  // Fallback for other platforms
  return "/usr/local/bin:/usr/bin:/bin";
}

/**
 * Default justfile locations
 */
export const DEFAULT_JUSTFILE_LOCATIONS: JustfileLocation[] = [
  { label: "vault", path: "justfile" },
];

/**
 * Default plugin settings
 */
export const DEFAULT_SETTINGS: JustfilePluginSettings = {
  justExecutablePath: getDefaultJustPath(),
  shellPath: getDefaultShellPath(),
  pathEnvironment: getDefaultPathEnvironment(),
  justfileLocations: DEFAULT_JUSTFILE_LOCATIONS,
};
