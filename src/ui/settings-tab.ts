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

    // Justfile Locations
    containerEl.createEl("h3", { text: "Justfile locations" });
    containerEl.createEl("p", {
      text: "Paths are relative to the vault root, or absolute. Each location's label prefixes its recipe commands.",
      cls: "setting-item-description",
    });

    const locations = this.plugin.settings.justfileLocations;
    for (let i = 0; i < locations.length; i++) {
      const location = locations[i];
      new Setting(containerEl)
        .addText((text) =>
          text
            .setPlaceholder("Label")
            .setValue(location.label)
            .onChange(async (value) => {
              this.plugin.settings.justfileLocations[i].label = value;
              await this.plugin.saveSettings();
            })
        )
        .addText((text) => {
          text
            .setPlaceholder("justfile")
            .setValue(location.path)
            .onChange(async (value) => {
              this.plugin.settings.justfileLocations[i].path = value;
              await this.plugin.saveSettings();
            });
          text.inputEl.style.width = "20em";
          return text;
        })
        .addButton((btn) =>
          btn
            .setIcon("trash")
            .setWarning()
            .setTooltip("Remove this location")
            .onClick(async () => {
              this.plugin.settings.justfileLocations.splice(i, 1);
              await this.plugin.saveSettings();
              this.display();
            })
        );
    }

    new Setting(containerEl).setName("Add justfile location").addButton((btn) =>
      btn
        .setButtonText("Add")
        .setCta()
        .onClick(async () => {
          this.plugin.settings.justfileLocations.push({
            label: "",
            path: "justfile",
          });
          await this.plugin.saveSettings();
          this.display();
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
