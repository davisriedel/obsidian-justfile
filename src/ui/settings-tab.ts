/**
 * Settings tab for the Justfile plugin
 */

import { type App, PluginSettingTab, Setting } from "obsidian";
import type JustfilePlugin from "@/main";

/**
 * Settings tab for configuring just executable path, shell, and PATH environment
 */
export class JustfileSettingsTab extends PluginSettingTab {
  plugin: JustfilePlugin;

  constructor(app: App, plugin: JustfilePlugin) {
    super(app, plugin);
    this.plugin = plugin;
  }

  display(): void {
    const { containerEl } = this;
    containerEl.empty();

    containerEl.createEl("h2", { text: "Justfile Plugin Settings" });

    // Just Executable Path
    new Setting(containerEl)
      .setName("Just executable path")
      .setDesc(
        "Path to the just executable. Can be 'just' (if in PATH) or an absolute path like '/usr/local/bin/just'"
      )
      .addText((text) =>
        text
          .setPlaceholder("just")
          .setValue(this.plugin.settings.justExecutablePath)
          .onChange(async (value) => {
            this.plugin.settings.justExecutablePath = value;
            await this.plugin.saveSettings();
          })
      );

    // Shell Path
    new Setting(containerEl)
      .setName("Shell path")
      .setDesc(
        "Shell to use when executing recipes. Unix: /bin/sh or /bin/bash, Windows: powershell.exe or cmd.exe"
      )
      .addText((text) =>
        text
          .setPlaceholder("/bin/sh")
          .setValue(this.plugin.settings.shellPath)
          .onChange(async (value) => {
            this.plugin.settings.shellPath = value;
            await this.plugin.saveSettings();
          })
      );

    // PATH Environment
    new Setting(containerEl)
      .setName("PATH environment")
      .setDesc(
        "PATH environment variable for command execution. Colon-separated on Unix, semicolon-separated on Windows."
      )
      .addTextArea((text) =>
        text
          .setPlaceholder("/usr/local/bin:/usr/bin:/bin")
          .setValue(this.plugin.settings.pathEnvironment)
          .onChange(async (value) => {
            this.plugin.settings.pathEnvironment = value;
            await this.plugin.saveSettings();
          })
      );

    // Reset button
    new Setting(containerEl)
      .setName("Reset to defaults")
      .setDesc("Reset all settings to platform-specific defaults")
      .addButton((button) =>
        button
          .setButtonText("Reset")
          .setWarning()
          .onClick(async () => {
            await this.plugin.resetSettings();
            this.display(); // Refresh the display
          })
      );
  }
}
