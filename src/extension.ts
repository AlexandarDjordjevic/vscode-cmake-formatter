import * as vscode from 'vscode';
import { CMakeFormattingProvider } from './formatter';

export function activate(context: vscode.ExtensionContext): void {
    const formatter = new CMakeFormattingProvider();

    const disposable = vscode.languages.registerDocumentFormattingEditProvider(
        { language: 'cmake', scheme: 'file' },
        formatter
    );

    context.subscriptions.push(disposable);

    console.log('CMake Formatter extension is now active');
}

export function deactivate(): void {
    // Nothing to clean up
}
