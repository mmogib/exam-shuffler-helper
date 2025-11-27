# Installation and Testing Instructions

## Quick Start

### Testing in Development Mode

1. **Open the Extension in VS Code**
   ```bash
   code /home/claude/shuffler_vscode_ext
   ```

2. **Install Dependencies** (if not already done)
   ```bash
   npm install
   ```

3. **Compile the Extension**
   ```bash
   npm run compile
   ```

4. **Launch Extension Development Host**
   - Press `F5` in VS Code
   - Or go to Run → Start Debugging
   - This will open a new VS Code window with the extension loaded

5. **Open the Sample File**
   - In the Extension Development Host window, open `sample-exam.tex`
   - You should see:
     - Syntax highlighting on all exam tags
     - Auto-completion when you type `%` inside a settings block
     - Validation errors if you have mismatched tags

6. **Try the Snippets**
   - Create a new `.tex` file
   - Type `exammc` and press Tab - this will create a complete multiple choice question
   - Try other snippet prefixes: `examsetting`, `examq`, `examo`, `examfixed`, etc.

### Building a VSIX Package

To create an installable `.vsix` file:

1. **Install vsce** (VS Code Extension Manager)
   ```bash
   npm install -g @vscode/vsce
   ```

2. **Build the Package**
   ```bash
   cd /home/claude/shuffler_vscode_ext
   vsce package
   ```

3. **Install the Extension**
   - In VS Code: Extensions → ... (More Actions) → Install from VSIX
   - Select the generated `.vsix` file

### Testing Features

#### 1. Syntax Highlighting
Open `sample-exam.tex` and verify that:
- Settings block parameters are highlighted
- Question tags `%{#q}` and `%{/q}` are highlighted
- Option tags `%{#o}` and `%{/o}` are highlighted
- Special tags like `%{#fixed}` are highlighted

#### 2. Tag Validation
Try these tests:

**Test unclosed tag:**
```latex
%{#q}
This is a question without closing tag
```
You should see an error: "Opening tag %{#q} is not closed"

**Test closing without opening:**
```latex
This has no opening tag
%{/q}
```
You should see an error: "Closing tag %{/q} without matching opening tag"

#### 3. Fixed Options Validation
Try this:
```latex
\item
%{#fixed-options:D}
%{#q}
Question text
%{/q}

  \begin{enumerate}
    \item
    %{#o}
    Option A
    %{/o}
    \item
    %{#o}
    Option B
    %{/o}
  \end{enumerate}
```
You should see a warning: "Answer letter 'D' (position 4) exceeds available options (2 options found)"

#### 4. Auto-completion
1. Create or open a `.tex` file
2. Type:
   ```latex
   %{#setting}
   %
   ```
3. After typing `%`, you should see auto-completion suggestions for setting parameters

#### 5. Code Snippets
Test each snippet:
- `examsetting` → Complete settings block
- `exammc` → Multiple choice question
- `examfixed` → Fixed position question
- `examfixedopt` → Question with fixed options
- `examseparate` → Separate page question
- `examimg` → Question with image

### Configuration

Access settings:
1. File → Preferences → Settings
2. Search for "Exam Shuffler"
3. Toggle validation options:
   - Validate Tags
   - Validate Fixed Options

### Troubleshooting

**Extension not loading?**
- Make sure you compiled with `npm run compile`
- Check the Debug Console for errors (View → Debug Console)

**Snippets not working?**
- Make sure the file language is set to LaTeX
- Check the bottom right of VS Code window - it should say "LaTeX"

**Syntax highlighting not showing?**
- The extension injects grammar into LaTeX files
- You may need to reload VS Code or reopen the file

**No validation errors showing?**
- Check that validation is enabled in settings
- Make sure the file is saved (unsaved files may not be validated)

## Directory Structure

```
shuffler_vscode_ext/
├── .vscode/              # VS Code debug configuration
│   ├── launch.json
│   └── tasks.json
├── src/                  # TypeScript source files
│   └── extension.ts      # Main extension code
├── out/                  # Compiled JavaScript (generated)
│   └── extension.js
├── syntaxes/             # Syntax highlighting grammar
│   └── exam-markup.tmLanguage.json
├── snippets/             # Code snippets
│   └── exam-snippets.json
├── node_modules/         # Dependencies (generated)
├── package.json          # Extension manifest
├── tsconfig.json         # TypeScript configuration
├── README.md             # Documentation
├── CHANGELOG.md          # Version history
├── INSTALL.md            # This file
└── sample-exam.tex       # Sample file for testing
```

## Next Steps

After testing the extension, you can:
1. Customize the colors by adding a color theme
2. Add more snippets for your specific needs
3. Enhance validation with additional rules
4. Add quick fixes for common errors
5. Implement folding support
6. Add an outline view for questions

## Publishing (Optional)

To publish to the VS Code Marketplace:
1. Create a publisher account at https://marketplace.visualstudio.com/
2. Update the `publisher` field in `package.json`
3. Get a Personal Access Token from Azure DevOps
4. Run: `vsce publish`

For more info: https://code.visualstudio.com/api/working-with-extensions/publishing-extension
