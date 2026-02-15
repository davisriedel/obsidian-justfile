/**
 * Modal for collecting recipe parameter values from the user
 */

import { type App, Modal, Setting } from "obsidian";

/**
 * Modal to prompt user for recipe parameters
 */
export class ParameterModal extends Modal {
  private readonly parameters: string[];
  private readonly recipeName: string;
  private readonly values: string[];
  private readonly onSubmit: (values: string[] | null) => void;

  constructor(
    app: App,
    recipeName: string,
    parameters: string[],
    onSubmit: (values: string[] | null) => void
  ) {
    super(app);
    this.recipeName = recipeName;
    this.parameters = parameters;
    this.values = new Array(parameters.length).fill("");
    this.onSubmit = onSubmit;
  }

  override onOpen(): void {
    const { contentEl } = this;

    contentEl.createEl("h2", {
      text: `Parameters for ${this.recipeName}`,
    });

    // Create input fields for each parameter
    for (const [index, paramName] of this.parameters.entries()) {
      new Setting(contentEl)
        .setName(paramName)
        .setDesc(`Value for parameter: ${paramName}`)
        .addText((text) =>
          text
            .setPlaceholder(`Enter ${paramName}`)
            .setValue(this.values[index])
            .onChange((value) => {
              this.values[index] = value;
            })
        );
    }

    // Add buttons
    new Setting(contentEl)
      .addButton((btn) =>
        btn
          .setButtonText("Cancel")
          .setCta()
          .onClick(() => {
            this.close();
            this.onSubmit(null);
          })
      )
      .addButton((btn) =>
        btn
          .setButtonText("OK")
          .setCta()
          .onClick(() => {
            // Validate: all parameters must be provided
            const allFilled = this.values.every((v) => v.trim() !== "");
            if (!allFilled) {
              // Could show an error notice here
              return;
            }

            this.close();
            this.onSubmit(this.values);
          })
      );
  }

  override onClose(): void {
    const { contentEl } = this;
    contentEl.empty();
  }
}
