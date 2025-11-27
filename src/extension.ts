import * as vscode from 'vscode';

interface TagMatch {
    type: 'setting' | 'q' | 'o';
    isClosing: boolean;
    range: vscode.Range;
    line: number;
}

interface FixedOptionsMatch {
    letter: string;
    range: vscode.Range;
    line: number;
}

export function activate(context: vscode.ExtensionContext) {
    console.log('Exam Shuffler Helper is now active!');

    // Create diagnostic collection
    const diagnosticCollection = vscode.languages.createDiagnosticCollection('examShuffler');
    context.subscriptions.push(diagnosticCollection);

    // Validate on document open and change
    if (vscode.window.activeTextEditor) {
        updateDiagnostics(vscode.window.activeTextEditor.document, diagnosticCollection);
    }

    context.subscriptions.push(
        vscode.window.onDidChangeActiveTextEditor(editor => {
            if (editor) {
                updateDiagnostics(editor.document, diagnosticCollection);
            }
        })
    );

    context.subscriptions.push(
        vscode.workspace.onDidChangeTextDocument(e => {
            if (e.document === vscode.window.activeTextEditor?.document) {
                updateDiagnostics(e.document, diagnosticCollection);
            }
        })
    );

    context.subscriptions.push(
        vscode.workspace.onDidCloseTextDocument(doc => {
            diagnosticCollection.delete(doc.uri);
        })
    );

    // Register completion provider for settings
    const settingsCompletionProvider = vscode.languages.registerCompletionItemProvider(
        'latex',
        {
            provideCompletionItems(document: vscode.TextDocument, position: vscode.Position) {
                const linePrefix = document.lineAt(position).text.substr(0, position.character);
                
                // Check if we're inside a settings block
                const textBeforeCursor = document.getText(new vscode.Range(new vscode.Position(0, 0), position));
                const inSettingsBlock = /%\{#setting\}/.test(textBeforeCursor) && 
                                       !/%\{\/setting\}/.test(textBeforeCursor.substring(textBeforeCursor.lastIndexOf('%{#setting}')));
                
                if (!inSettingsBlock || !linePrefix.startsWith('%')) {
                    return undefined;
                }

                const settingParams = [
                    'university', 'department', 'term', 'coursecode', 'examname',
                    'examdate', 'timeallowed', 'numberofvestions', 'groups',
                    'examtype', 'code_name', 'code_numbering', 'includeCoverPage',
                    'paper_size', 'seed'
                ];

                return settingParams.map(param => {
                    const item = new vscode.CompletionItem(`%${param}=`, vscode.CompletionItemKind.Property);
                    item.insertText = `${param}=`;
                    item.documentation = new vscode.MarkdownString(`Setting parameter: **${param}**`);
                    return item;
                });
            }
        },
        '%' // Trigger completion on %
    );

    context.subscriptions.push(settingsCompletionProvider);
}

function updateDiagnostics(document: vscode.TextDocument, collection: vscode.DiagnosticCollection): void {
    if (document.languageId !== 'latex') {
        return;
    }

    const config = vscode.workspace.getConfiguration('examShuffler');
    const validateTags = config.get<boolean>('validateTags', true);
    const validateFixedOptions = config.get<boolean>('validateFixedOptions', true);

    if (!validateTags && !validateFixedOptions) {
        return;
    }

    const diagnostics: vscode.Diagnostic[] = [];

    if (validateTags) {
        diagnostics.push(...validateTagMatching(document));
    }

    if (validateFixedOptions) {
        diagnostics.push(...validateFixedOptionsLetters(document));
    }

    collection.set(document.uri, diagnostics);
}

function validateTagMatching(document: vscode.TextDocument): vscode.Diagnostic[] {
    const diagnostics: vscode.Diagnostic[] = [];
    const text = document.getText();
    
    // Track tag stacks for each type
    const settingStack: TagMatch[] = [];
    const questionStack: TagMatch[] = [];
    const optionStack: TagMatch[] = [];

    // Regex patterns for tags
    const patterns = [
        { regex: /%\{(#|\/)(setting)\}/g, type: 'setting' as const },
        { regex: /%\{(#|\/)(q)\}/g, type: 'q' as const },
        { regex: /%\{(#|\/)(o)\}/g, type: 'o' as const }
    ];

    for (const pattern of patterns) {
        let match;
        const regex = new RegExp(pattern.regex);
        
        while ((match = regex.exec(text)) !== null) {
            const startPos = document.positionAt(match.index);
            const endPos = document.positionAt(match.index + match[0].length);
            const range = new vscode.Range(startPos, endPos);
            const isClosing = match[1] === '/';
            
            const tagMatch: TagMatch = {
                type: pattern.type,
                isClosing: isClosing,
                range: range,
                line: startPos.line
            };

            const stack = pattern.type === 'setting' ? settingStack :
                         pattern.type === 'q' ? questionStack : optionStack;

            if (isClosing) {
                if (stack.length === 0) {
                    // Closing tag without opening
                    const diagnostic = new vscode.Diagnostic(
                        range,
                        `Closing tag %{/${pattern.type}} without matching opening tag`,
                        vscode.DiagnosticSeverity.Error
                    );
                    diagnostic.source = 'exam-shuffler';
                    diagnostics.push(diagnostic);
                } else {
                    stack.pop();
                }
            } else {
                stack.push(tagMatch);
            }
        }
    }

    // Check for unclosed tags
    const allStacks = [
        { stack: settingStack, name: 'setting' },
        { stack: questionStack, name: 'q' },
        { stack: optionStack, name: 'o' }
    ];

    for (const { stack, name } of allStacks) {
        for (const unclosedTag of stack) {
            const diagnostic = new vscode.Diagnostic(
                unclosedTag.range,
                `Opening tag %{#${name}} is not closed`,
                vscode.DiagnosticSeverity.Error
            );
            diagnostic.source = 'exam-shuffler';
            diagnostics.push(diagnostic);
        }
    }

    return diagnostics;
}

function validateFixedOptionsLetters(document: vscode.TextDocument): vscode.Diagnostic[] {
    const diagnostics: vscode.Diagnostic[] = [];
    const text = document.getText();
    
    // Find all fixed-options tags
    const fixedOptionsRegex = /%\{#fixed-options:([A-Z])\}/g;
    let match;
    
    while ((match = fixedOptionsRegex.exec(text)) !== null) {
        const letter = match[1];
        const tagStartPos = document.positionAt(match.index);
        const tagEndPos = document.positionAt(match.index + match[0].length);
        const tagRange = new vscode.Range(tagStartPos, tagEndPos);
        
        // Find the question block that follows this tag
        const questionStart = text.indexOf('%{#q}', match.index);
        if (questionStart === -1) {
            continue;
        }
        
        const questionEnd = text.indexOf('%{/q}', questionStart);
        if (questionEnd === -1) {
            continue;
        }
        
        // Find all options after the question end
        // We need to find where this question's options end
        const searchStart = questionEnd + 5; // After %{/q}
        const remainingText = text.substring(searchStart);
        
        // Strategy: Count all %{#o} tags until we hit:
        // 1. Another %{#fixed-options:X} tag (next question with fixed options)
        // 2. A line starting with \item followed by %{#q} (next regular question)
        // 3. A line starting with \item followed by %{#fixed} (next fixed question)
        // 4. End of document
        
        // Find the next question marker
        const nextFixedOptions = remainingText.search(/%\{#fixed-options:[A-Z]\}/);
        const nextFixed = remainingText.search(/%\{#fixed\}/);
        
        // Find next \item that's followed by a question tag
        // Look for \item followed by either %{#fixed-options, %{#fixed}, or %{#q}
        const nextQuestion = remainingText.search(/\\item[^\n]*(?:%\{#fixed-options:[A-Z]\}|%\{#fixed\}|%\{#q\})/);
        
        // Get the minimum position (earliest next question)
        const endPositions = [nextFixedOptions, nextFixed, nextQuestion].filter(idx => idx !== -1);
        const searchEnd = endPositions.length > 0 ? Math.min(...endPositions) : remainingText.length;
        
        const optionsText = remainingText.substring(0, searchEnd);
        
        // Count options
        const optionMatches = optionsText.match(/%\{#o\}/g);
        const optionCount = optionMatches ? optionMatches.length : 0;
        
        if (optionCount === 0) {
            continue;
        }
        
        // Convert letter to index (A=0, B=1, etc.)
        const letterIndex = letter.charCodeAt(0) - 'A'.charCodeAt(0);
        
        if (letterIndex >= optionCount) {
            const diagnostic = new vscode.Diagnostic(
                tagRange,
                `Answer letter '${letter}' (position ${letterIndex + 1}) exceeds available options (${optionCount} options found)`,
                vscode.DiagnosticSeverity.Warning
            );
            diagnostic.source = 'exam-shuffler';
            diagnostics.push(diagnostic);
        }
    }
    
    return diagnostics;
}

export function deactivate() {}
