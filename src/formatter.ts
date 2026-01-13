import * as vscode from 'vscode';
import { spawn } from 'child_process';

export class CMakeFormattingProvider implements vscode.DocumentFormattingEditProvider {
    public provideDocumentFormattingEdits(
        document: vscode.TextDocument,
        options: vscode.FormattingOptions,
        token: vscode.CancellationToken
    ): Promise<vscode.TextEdit[]> {
        return this.formatDocument(document, token);
    }

    private async formatDocument(
        document: vscode.TextDocument,
        token: vscode.CancellationToken
    ): Promise<vscode.TextEdit[]> {
        const config = vscode.workspace.getConfiguration('cmakeFormatter');
        const gersemiPath = config.get<string>('gersemiPath', 'gersemi');
        const lineWidth = config.get<number>('lineWidth', 80);

        const originalText = document.getText();

        try {
            const formattedText = await this.runGersemi(
                gersemiPath,
                lineWidth,
                originalText,
                token
            );

            if (formattedText === originalText) {
                return [];
            }

            const fullRange = new vscode.Range(
                document.positionAt(0),
                document.positionAt(originalText.length)
            );

            return [vscode.TextEdit.replace(fullRange, formattedText)];
        } catch (error) {
            const message = error instanceof Error ? error.message : String(error);
            vscode.window.showErrorMessage(`CMake Formatter: ${message}`);
            return [];
        }
    }

    private runGersemi(
        gersemiPath: string,
        lineWidth: number,
        content: string,
        token: vscode.CancellationToken
    ): Promise<string> {
        return new Promise((resolve, reject) => {

            const currentlyOpenFilePath = vscode.window.activeTextEditor?.document.uri.fsPath;

            if (!currentlyOpenFilePath == undefined) {
                console.log("No active text editor or file is untitled.");
                reject(new Error("No active text editor or file is untitled."));
            }

            console.log(`Current file path: ${currentlyOpenFilePath}`);

            const args = [currentlyOpenFilePath as string];
            const process = spawn(gersemiPath, args, {
                stdio: ['pipe', 'pipe', 'pipe']
            });

            let stdout = '';
            let stderr = '';

            process.stdout.on('data', (data: Buffer) => {
                stdout += data.toString();
            });

            process.stderr.on('data', (data: Buffer) => {
                stderr += data.toString();
            });

            process.on('error', (error: NodeJS.ErrnoException) => {
                if (error.code === 'ENOENT') {
                    reject(new Error(
                        `gersemi not found. Please install it with: pip install gersemi\n` +
                        `Or set the correct path in settings: cmakeFormatter.gersemiPath`
                    ));
                } else {
                    reject(new Error(`Failed to run gersemi: ${error.message}`));
                }
            });

            process.on('close', (code: number | null) => {
                if (code === 0) {
                    resolve(stdout);
                } else {
                    reject(new Error(`gersemi failed with code ${code}: ${stderr}`));
                }
            });

            token.onCancellationRequested(() => {
                process.kill();
                reject(new Error('Formatting cancelled'));
            });

            process.stdin.write(content);
            process.stdin.end();
        });
    }
}
