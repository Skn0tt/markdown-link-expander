import * as vscode from "vscode";
import { fetchTitle } from "./fetchTitle";

export function activate(context: vscode.ExtensionContext) {
  const disposable = vscode.commands.registerCommand(
    "markdown-link-expander.expand",
    async () => {
      const editor = vscode.window.activeTextEditor;
      if (!editor) {
        return;
      }

      const document = editor.document;
      const selection = editor.selection;
      const input = selection.isEmpty
        ? await vscode.window.showInputBox({ prompt: "Enter a URL to expand" })
        : document.getText(selection);
      if (!input || !input.trim()) {
        return;
      }

      const value = input.trim();
      const url = /^https?:\/\//i.test(value) ? value : "https://" + value;

      await vscode.window.withProgress(
        { location: vscode.ProgressLocation.Notification, title: "Fetching title ..." },
        async () => {
          try {
            const title = await fetchTitle(url);
            const markdownLink = `[${title}](${url})`;
            editor.edit((editBuilder) => {
              editBuilder.replace(selection, markdownLink);
            });
          } catch (error) {
            vscode.window.showErrorMessage("Failed to fetch title.");
          }
        }
      );
    }
  );

  context.subscriptions.push(disposable);
}

export function deactivate() {}
