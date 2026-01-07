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

    // Create status bar item
    const statusBarItem = vscode.window.createStatusBarItem(vscode.StatusBarAlignment.Right, 100);
    statusBarItem.tooltip = 'Exam Shuffler: Question and Option Count';
    context.subscriptions.push(statusBarItem);

    // Validate and update status bar on document open and change
    if (vscode.window.activeTextEditor) {
        updateDiagnostics(vscode.window.activeTextEditor.document, diagnosticCollection);
        updateStatusBar(vscode.window.activeTextEditor.document, statusBarItem);
    }

    context.subscriptions.push(
        vscode.window.onDidChangeActiveTextEditor(editor => {
            if (editor) {
                updateDiagnostics(editor.document, diagnosticCollection);
                updateStatusBar(editor.document, statusBarItem);
            } else {
                statusBarItem.hide();
            }
        })
    );

    context.subscriptions.push(
        vscode.workspace.onDidChangeTextDocument(e => {
            if (e.document === vscode.window.activeTextEditor?.document) {
                updateDiagnostics(e.document, diagnosticCollection);
                updateStatusBar(e.document, statusBarItem);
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

    // Register completion provider for tags
    const tagCompletionProvider = vscode.languages.registerCompletionItemProvider(
        'latex',
        {
            provideCompletionItems(document: vscode.TextDocument, position: vscode.Position) {
                const linePrefix = document.lineAt(position).text.substring(0, position.character);

                // Check if we're typing a tag (after %{#)
                if (!linePrefix.endsWith('%{#')) {
                    return undefined;
                }

                const completionItems: vscode.CompletionItem[] = [];

                // Block tags (with opening and closing)
                const blockTags = [
                    {
                        name: 'setting',
                        description: 'Exam metadata block (university, coursecode, examname, etc.)',
                        snippet: 'setting}\n%\t$0\n%{/setting}'
                    },
                    {
                        name: 'instructions',
                        description: 'Exam instructions block',
                        snippet: 'instructions}\n%$0\n%{/instructions}'
                    },
                    {
                        name: 'preamble',
                        description: 'Custom LaTeX preamble for packages and commands',
                        snippet: 'preamble}\n$0\n%{/preamble}'
                    },
                    {
                        name: 'q',
                        description: 'Question content block',
                        snippet: 'q}\n$0\n%{/q}'
                    },
                    {
                        name: 'o',
                        description: 'Individual option/answer block',
                        snippet: 'o}\n$0\n%{/o}'
                    }
                ];

                blockTags.forEach(tag => {
                    const item = new vscode.CompletionItem(tag.name, vscode.CompletionItemKind.Snippet);
                    item.insertText = new vscode.SnippetString(tag.snippet);
                    item.documentation = new vscode.MarkdownString(tag.description);
                    item.detail = `%{#${tag.name}}...%{/${tag.name}}`;
                    completionItems.push(item);
                });

                // Single-line tags (no closing tag)
                const singleTags = [
                    {
                        name: 'fixed',
                        description: 'Lock both question position AND option order (cannot be combined with fixed-options)',
                        snippet: 'fixed}'
                    },
                    {
                        name: 'fixed-options',
                        description: 'Lock option order only, position can shuffle (specify correct answer letter)',
                        snippet: 'fixed-options:${1:A}}'
                    },
                    {
                        name: 'separate-page',
                        description: 'Force question to appear on its own page',
                        snippet: 'separate-page}'
                    }
                ];

                singleTags.forEach(tag => {
                    const item = new vscode.CompletionItem(tag.name, vscode.CompletionItemKind.Keyword);
                    item.insertText = new vscode.SnippetString(tag.snippet);
                    item.documentation = new vscode.MarkdownString(tag.description);
                    item.detail = tag.name === 'fixed-options' ? '%{#fixed-options:A}' : `%{#${tag.name}}`;
                    completionItems.push(item);
                });

                return completionItems;
            }
        },
        '#' // Trigger completion on # (after %{)
    );

    context.subscriptions.push(tagCompletionProvider);

    // Register hover provider for tags
    const hoverProvider = vscode.languages.registerHoverProvider(
        'latex',
        {
            provideHover(document: vscode.TextDocument, position: vscode.Position) {
                const range = document.getWordRangeAtPosition(position, /%\{#?[^}]*\}/);
                if (!range) {
                    return undefined;
                }

                const word = document.getText(range);

                // Tag documentation map
                const tagDocs: { [key: string]: { title: string; description: string; example?: string } } = {
                    '%{#setting}': {
                        title: 'Settings Block',
                        description: 'Contains exam metadata like university, coursecode, examname, etc.',
                        example: '%{#setting}\n%   university=KFUPM\n%   coursecode=MATH 101\n%{/setting}'
                    },
                    '%{#instructions}': {
                        title: 'Instructions Block',
                        description: 'Contains exam instructions for students.',
                        example: '%{#instructions}\n%Read all questions carefully\n%{/instructions}'
                    },
                    '%{#preamble}': {
                        title: 'Preamble Block',
                        description: 'Custom LaTeX preamble for packages and commands.',
                        example: '%{#preamble}\n\\usepackage{amsmath}\n%{/preamble}'
                    },
                    '%{#q}': {
                        title: 'Question Block',
                        description: 'Marks the beginning of question content.',
                        example: '%{#q}\nWhat is 2 + 2?\n%{/q}'
                    },
                    '%{#o}': {
                        title: 'Option Block',
                        description: 'Marks an individual answer option.',
                        example: '%{#o}\nFour\n%{/o}'
                    },
                    '%{#fixed}': {
                        title: 'Fixed Position Tag',
                        description: '**Locks BOTH position AND option order** - Question will not shuffle and options will not shuffle.\n\n⚠️ Cannot be combined with `fixed-options`',
                        example: '%{#fixed}\n%{#q}\nStudent ID:\n%{/q}'
                    },
                    '%{#separate-page}': {
                        title: 'Separate Page Tag',
                        description: 'Forces this question to appear on its own page.',
                        example: '%{#separate-page}\n%{#q}\nEssay question...\n%{/q}'
                    }
                };

                // Check for fixed-options with letter (e.g., %{#fixed-options:C})
                const fixedOptionsMatch = word.match(/%\{#fixed-options:([A-E])\}/);
                if (fixedOptionsMatch) {
                    const letter = fixedOptionsMatch[1];
                    const markdown = new vscode.MarkdownString();
                    markdown.appendMarkdown('**Fixed Options Tag**\n\n');
                    markdown.appendMarkdown(`**Locks option order only** - Position can shuffle, but options stay in order.\n\n`);
                    markdown.appendMarkdown(`Correct answer: **${letter}**\n\n`);
                    markdown.appendMarkdown('⚠️ Cannot be combined with `fixed`\n\n');
                    markdown.appendMarkdown('```latex\n%{#fixed-options:B}\n%{#q}\nWhich is correct?\n%{/q}\n```');
                    return new vscode.Hover(markdown);
                }

                // Check for generic fixed-options
                if (word === '%{#fixed-options}') {
                    const markdown = new vscode.MarkdownString();
                    markdown.appendMarkdown('**Fixed Options Tag**\n\n');
                    markdown.appendMarkdown('**Locks option order only** - Position can shuffle.\n\n');
                    markdown.appendMarkdown('⚠️ Must specify correct answer letter: `%{#fixed-options:A}`');
                    return new vscode.Hover(markdown);
                }

                // Check closing tags
                const closingMatch = word.match(/%\{\/(setting|instructions|preamble|q|o)\}/);
                if (closingMatch) {
                    const tagName = closingMatch[1];
                    return new vscode.Hover(`Closing tag for \`%{#${tagName}}\` block`);
                }

                // Return documentation for opening tags
                const doc = tagDocs[word];
                if (doc) {
                    const markdown = new vscode.MarkdownString();
                    markdown.appendMarkdown(`**${doc.title}**\n\n`);
                    markdown.appendMarkdown(`${doc.description}\n\n`);
                    if (doc.example) {
                        markdown.appendMarkdown('**Example:**\n```latex\n' + doc.example + '\n```');
                    }
                    return new vscode.Hover(markdown);
                }

                return undefined;
            }
        }
    );

    context.subscriptions.push(hoverProvider);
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

    if (validateTags) {
        diagnostics.push(...validateContentAndConflicts(document));
    }

    collection.set(document.uri, diagnostics);
}

function updateStatusBar(document: vscode.TextDocument, statusBarItem: vscode.StatusBarItem): void {
    // Only show for LaTeX files
    if (document.languageId !== 'latex') {
        statusBarItem.hide();
        return;
    }

    const text = document.getText();

    // Count questions (%{#q} tags)
    const questionMatches = text.match(/%\{#q\}/g);
    const questionCount = questionMatches ? questionMatches.length : 0;

    // Count options (%{#o} tags)
    const optionMatches = text.match(/%\{#o\}/g);
    const optionCount = optionMatches ? optionMatches.length : 0;

    // Update status bar with icon and counts
    if (questionCount > 0 || optionCount > 0) {
        statusBarItem.text = `$(file-text) ${questionCount} questions | $(checklist) ${optionCount} options`;
        statusBarItem.show();
    } else {
        statusBarItem.hide();
    }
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

function validateContentAndConflicts(document: vscode.TextDocument): vscode.Diagnostic[] {
    const diagnostics: vscode.Diagnostic[] = [];
    const text = document.getText();
    const lines = text.split('\n');

    // Find all questions with their tags
    interface QuestionInfo {
        startLine: number;
        endLine: number;
        hasFix: boolean;
        hasFixedOptions: boolean;
        fixedTagRange?: vscode.Range;
        fixedOptionsRange?: vscode.Range;
        questionRange?: vscode.Range;
        isEmpty: boolean;
    }

    const questions: QuestionInfo[] = [];
    let currentQuestionStart = -1;
    let currentQuestionEnd = -1;
    let hasFix = false;
    let hasFixedOptions = false;
    let fixedTagRange: vscode.Range | undefined;
    let fixedOptionsRange: vscode.Range | undefined;
    let questionRange: vscode.Range | undefined;
    let questionContent = '';

    for (let i = 0; i < lines.length; i++) {
        const line = lines[i];

        // Detect question start
        if (line.includes('%{#q}')) {
            if (currentQuestionStart !== -1) {
                // Save previous question
                questions.push({
                    startLine: currentQuestionStart,
                    endLine: currentQuestionEnd !== -1 ? currentQuestionEnd : i - 1,
                    hasFix,
                    hasFixedOptions,
                    fixedTagRange,
                    fixedOptionsRange,
                    questionRange,
                    isEmpty: questionContent.trim().length === 0
                });
            }
            // Start new question
            currentQuestionStart = i;
            currentQuestionEnd = -1;
            hasFix = false;
            hasFixedOptions = false;
            fixedTagRange = undefined;
            fixedOptionsRange = undefined;
            questionContent = '';

            const qStartPos = document.positionAt(text.substring(0, text.indexOf('%{#q}', document.offsetAt(new vscode.Position(i, 0)))).length);
            const qEndPos = document.positionAt(text.substring(0, text.indexOf('%{#q}', document.offsetAt(new vscode.Position(i, 0))) + 5).length);
            questionRange = new vscode.Range(qStartPos, qEndPos);
        }

        // Detect question end and capture content
        if (line.includes('%{/q}') && currentQuestionStart !== -1) {
            currentQuestionEnd = i;
            // Extract question content between %{#q} and %{/q}
            const startOffset = text.indexOf('%{#q}', document.offsetAt(new vscode.Position(currentQuestionStart, 0))) + 5;
            const endOffset = text.indexOf('%{/q}', document.offsetAt(new vscode.Position(i, 0)));
            if (startOffset < endOffset) {
                questionContent = text.substring(startOffset, endOffset);
            }
        }

        // Detect fixed tag
        const fixedMatch = line.match(/%\{#fixed\}/);
        if (fixedMatch && currentQuestionStart !== -1) {
            hasFix = true;
            const fixedIndex = line.indexOf('%{#fixed}');
            const startPos = new vscode.Position(i, fixedIndex);
            const endPos = new vscode.Position(i, fixedIndex + 9);
            fixedTagRange = new vscode.Range(startPos, endPos);
        }

        // Detect fixed-options tag
        const fixedOptionsMatch = line.match(/%\{#fixed-options:[A-E]\}/);
        if (fixedOptionsMatch && currentQuestionStart !== -1) {
            hasFixedOptions = true;
            const fixedOptionsIndex = line.indexOf(fixedOptionsMatch[0]);
            const startPos = new vscode.Position(i, fixedOptionsIndex);
            const endPos = new vscode.Position(i, fixedOptionsIndex + fixedOptionsMatch[0].length);
            fixedOptionsRange = new vscode.Range(startPos, endPos);
        }
    }

    // Save last question
    if (currentQuestionStart !== -1) {
        questions.push({
            startLine: currentQuestionStart,
            endLine: currentQuestionEnd !== -1 ? currentQuestionEnd : lines.length - 1,
            hasFix,
            hasFixedOptions,
            fixedTagRange,
            fixedOptionsRange,
            questionRange,
            isEmpty: questionContent.trim().length === 0
        });
    }

    // Check for conflicting tags and empty content
    for (const q of questions) {
        // Conflicting tags
        if (q.hasFix && q.hasFixedOptions) {
            if (q.fixedTagRange) {
                const diagnostic = new vscode.Diagnostic(
                    q.fixedTagRange,
                    'Conflicting tags: Cannot use both %{#fixed} and %{#fixed-options} on the same question',
                    vscode.DiagnosticSeverity.Error
                );
                diagnostic.source = 'exam-shuffler';
                diagnostic.relatedInformation = q.fixedOptionsRange ? [
                    new vscode.DiagnosticRelatedInformation(
                        new vscode.Location(document.uri, q.fixedOptionsRange),
                        'Other conflicting tag is here'
                    )
                ] : undefined;
                diagnostics.push(diagnostic);
            }
        }

        // Empty question content
        if (q.isEmpty && q.questionRange) {
            const diagnostic = new vscode.Diagnostic(
                q.questionRange,
                'Question content is empty',
                vscode.DiagnosticSeverity.Warning
            );
            diagnostic.source = 'exam-shuffler';
            diagnostics.push(diagnostic);
        }
    }

    // Validate empty options
    const optionRegex = /%\{#o\}([\s\S]*?)%\{\/o\}/g;
    let optionMatch;
    while ((optionMatch = optionRegex.exec(text)) !== null) {
        const content = optionMatch[1].trim();
        if (content.length === 0) {
            const startPos = document.positionAt(optionMatch.index);
            const endPos = document.positionAt(optionMatch.index + 6); // Length of %{#o}
            const diagnostic = new vscode.Diagnostic(
                new vscode.Range(startPos, endPos),
                'Option content is empty',
                vscode.DiagnosticSeverity.Warning
            );
            diagnostic.source = 'exam-shuffler';
            diagnostics.push(diagnostic);
        }
    }

    // Validate instructions block
    const instructionsMatch = text.match(/%\{#instructions\}([\s\S]*?)%\{\/instructions\}/);
    if (instructionsMatch) {
        const content = instructionsMatch[1].replace(/%/g, '').trim();
        if (content.length === 0) {
            const startIndex = text.indexOf('%{#instructions}');
            const startPos = document.positionAt(startIndex);
            const endPos = document.positionAt(startIndex + 16);
            const diagnostic = new vscode.Diagnostic(
                new vscode.Range(startPos, endPos),
                'Instructions block is empty',
                vscode.DiagnosticSeverity.Information
            );
            diagnostic.source = 'exam-shuffler';
            diagnostics.push(diagnostic);
        }
    }

    // Validate preamble block
    const preambleMatch = text.match(/%\{#preamble\}([\s\S]*?)%\{\/preamble\}/);
    if (preambleMatch) {
        const content = preambleMatch[1].trim();
        if (content.length === 0) {
            const startIndex = text.indexOf('%{#preamble}');
            const startPos = document.positionAt(startIndex);
            const endPos = document.positionAt(startIndex + 12);
            const diagnostic = new vscode.Diagnostic(
                new vscode.Range(startPos, endPos),
                'Preamble block is empty',
                vscode.DiagnosticSeverity.Information
            );
            diagnostic.source = 'exam-shuffler';
            diagnostics.push(diagnostic);
        }
    }

    return diagnostics;
}

export function deactivate() {}
