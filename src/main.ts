/**
 * Obsidian Justfile Plugin
 * Exposes justfile recipes as Obsidian commands
 */

import { Notice, Plugin } from "obsidian";
import { DEFAULT_SETTINGS } from "@/settings-defaults";
import type { JustfilePluginSettings, Recipe } from "@/types";
import { ParameterModal } from "@/ui/parameter-modal";
import { JustfileSettingsTab } from "@/ui/settings-tab";
import { executeRecipe } from "@/utils/executor";
import {
  checkJustAvailable,
  getJustfilePath,
  scanJustfile,
} from "@/utils/justfile";
import { getVaultRootPath } from "./utils/vault";

export default class JustfilePlugin extends Plugin {
  settings: JustfilePluginSettings = DEFAULT_SETTINGS;
  private registeredCommandIds: string[] = [];

  override async onload(): Promise<void> {
    console.log("Loading Justfile plugin");

    // Load settings
    await this.loadSettings();

    // Add settings tab
    this.addSettingTab(new JustfileSettingsTab(this.app, this));

    // Check if just command is available
    const justAvailable = await checkJustAvailable(
      this.settings.justExecutablePath,
      this.settings.pathEnvironment
    );
    if (!justAvailable) {
      new Notice(
        "Just command not found. Please install just to use this plugin.\nVisit: https://github.com/casey/just",
        10_000
      );
      return;
    }

    // Add refresh command
    this.addCommand({
      id: "refresh-commands",
      name: "Refresh commands",
      callback: () => {
        this.refreshCommands();
      },
    });

    // Initial scan and command registration
    await this.refreshCommands();
  }

  override onunload(): void {
    console.log("Unloading Justfile plugin");
    this.unregisterAllCommands();
  }

  /**
   * Refresh commands by re-scanning the justfile
   */
  private async refreshCommands(): Promise<void> {
    const vaultPath = getVaultRootPath(this.app);
    if (!vaultPath) {
      return Promise.reject("Unable to determine vault root path");
    }

    const justfilePath = getJustfilePath(vaultPath);

    // TODO: Obsidian does not support checking file existence for unsupported file types like justfiles
    // Check if justfile exists
    // const justfileExists = await this.app.vault.adapter.exists(justfilePath);
    // if (!justfileExists) {
    //   new Notice(
    //     "No justfile found in vault root. Please create a justfile to use this plugin.",
    //     5000
    //   );
    //   return;
    // }

    // Scan justfile
    const recipes = await scanJustfile(
      justfilePath,
      vaultPath,
      this.settings.justExecutablePath,
      this.settings.pathEnvironment
    );
    if (recipes === null) {
      new Notice("Failed to parse justfile. See console for details.", 5000);
      return;
    }

    // Unregister old commands
    this.unregisterAllCommands();

    // Register new commands
    for (const recipe of recipes) {
      this.registerRecipeCommand(recipe);
    }

    new Notice(`Reloaded ${recipes.length} recipes from justfile`, 3000);
  }

  /**
   * Register a command for a recipe
   */
  private registerRecipeCommand(recipe: Recipe): void {
    const commandId = `justfile-${recipe.name}`;

    this.addCommand({
      id: commandId,
      name: `${recipe.name}${recipe.description ? ` - ${recipe.description}` : ""}`,
      callback: async () => {
        await this.executeRecipe(recipe);
      },
    });

    this.registeredCommandIds.push(commandId);
  }

  /**
   * Execute a recipe, prompting for parameters if needed
   */
  private async executeRecipe(recipe: Recipe): Promise<void> {
    const vaultPath = getVaultRootPath(this.app);
    if (!vaultPath) {
      return Promise.reject("Unable to determine vault root path");
    }

    const justfilePath = getJustfilePath(vaultPath);

    // If recipe has parameters, prompt user
    let parameters: string[] = [];
    if (recipe.parameters.length > 0) {
      const paramValues = await this.promptForParameters(recipe);
      if (paramValues === null) {
        // User cancelled
        return;
      }
      parameters = paramValues;
    }

    // Execute the recipe
    const result = await executeRecipe(
      recipe.name,
      parameters,
      justfilePath,
      vaultPath,
      this.settings.justExecutablePath,
      this.settings.shellPath,
      this.settings.pathEnvironment
    );

    // Show result notice
    if (result.exitCode === 0) {
      new Notice(`✓ Justfile: ${recipe.name} completed`, 5000);
    } else if (result.exitCode === -1) {
      // Timeout
      new Notice(
        `✗ Justfile: ${recipe.name} timed out after ${Math.round(result.duration / 1000)}s`,
        0
      );
    } else {
      // Error
      const errorMsg = this.getFirstLineOfStderr(result.stderr);
      new Notice(
        `✗ Justfile: ${recipe.name} failed (exit code: ${result.exitCode})\n${errorMsg}`,
        0
      );
    }
  }

  /**
   * Prompt user for recipe parameters
   */
  private promptForParameters(recipe: Recipe): Promise<string[] | null> {
    return new Promise((resolve) => {
      const modal = new ParameterModal(
        this.app,
        recipe.name,
        recipe.parameters,
        (values) => {
          resolve(values);
        }
      );
      modal.open();
    });
  }

  /**
   * Get the first line of stderr for display in notices
   */
  private getFirstLineOfStderr(stderr: string): string {
    const firstLine = stderr.split("\n")[0];
    return firstLine.length > 100
      ? `${firstLine.substring(0, 97)}...`
      : firstLine;
  }

  /**
   * Unregister all recipe commands
   */
  private unregisterAllCommands(): void {
    // Note: Obsidian doesn't provide a direct way to unregister commands
    // They will be automatically cleaned up when the plugin is reloaded
    this.registeredCommandIds = [];
  }

  /**
   * Load settings from disk
   */
  async loadSettings(): Promise<void> {
    this.settings = { ...DEFAULT_SETTINGS, ...(await this.loadData()) };
  }

  /**
   * Save settings to disk
   */
  async saveSettings(): Promise<void> {
    await this.saveData(this.settings);
  }

  /**
   * Reset settings to platform-specific defaults
   */
  async resetSettings(): Promise<void> {
    this.settings = { ...DEFAULT_SETTINGS };
    await this.saveSettings();
  }
}
