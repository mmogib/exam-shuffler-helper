# CLAUDE.md

This file provides guidance to Claude Code (claude.ai/code) when working with code in this repository.

## Project Overview

A VS Code extension that provides syntax highlighting, snippets, validation, and auto-completion for LaTeX exam templates using special markup tags for exam shuffling and randomization. The extension helps educators create multiple versions of exams by marking questions and options that can be shuffled while maintaining fixed elements where needed.

**Companion Tool**: This extension is a companion to the **Exam Shuffler** web application (located at `../new-exam-shuffler/`). The web app accepts the `.tex` files created with this extension and generates multiple randomized exam versions.

### The Complete Workflow

1. **Write**: User creates LaTeX exam file in VS Code using this extension
   - Extension provides syntax highlighting for markup tags
   - Snippets for rapid question creation
   - Real-time validation of tag matching and structure
   - Auto-completion for exam settings

2. **Upload**: User uploads the `.tex` file to the Exam Shuffler web application
   - Web app parses the same `%{#q}` markup format
   - Supports LaTeX, CSV, and Excel formats (this extension focuses on LaTeX only)

3. **Generate**: Web app creates randomized exam versions
   - Shuffles questions and options based on markup tags
   - Generates answer keys for each version
   - Outputs complete LaTeX document ready for compilation

### Markup Format Compatibility

Both the extension and the web app use the **same markup format**:
- `%{#q}...%{/q}` for questions
- `%{#o}...%{/o}` for options
- `%{#setting}...%{/setting}` for exam metadata
- `%{#fixed}`, `%{#fixed-options:X}`, `%{#separate-page}` for special behaviors

Files created with this extension can be directly uploaded to the web app without any conversion.

## Development Commands

### Build & Compile
```bash
npm run compile          # Compile TypeScript to JavaScript
npm run watch           # Watch mode for development
npm run vscode:prepublish # Prepare for publishing (runs compile)
```

### Testing & Quality
```bash
npm run lint            # Run ESLint on src directory
npm run pretest         # Run compile and lint before tests
npm run test            # Run extension tests
```

### Package Installation
```bash
npm install             # Install all dependencies
```

## Architecture

### Extension Entry Point
- `src/extension.ts` - Single TypeScript file containing all extension logic
- Activates on LaTeX file open (`activationEvents: onLanguage:latex`)
- Compiled output goes to `out/extension.js`

### Core Components

**Validation System** (src/extension.ts:87-310)
- Real-time diagnostic collection for tag matching, option validation, and content checking
- Three validation stacks: `settingStack`, `questionStack`, `optionStack`
- `validateTagMatching()` - Ensures all opening tags have matching closing tags for `%{#setting}`, `%{#q}`, and `%{#o}`
- `validateFixedOptionsLetters()` - Validates that `%{#fixed-options:X}` letter corresponds to actual option count
- `validateContentAndConflicts()` - NEW: Detects conflicting tags, empty content, and validates instructions/preamble blocks
  - Conflicting tags: Error when question has both `%{#fixed}` and `%{#fixed-options}` (line 598-614)
  - Empty questions: Warning when question content is empty (line 617-625)
  - Empty options: Warning when option content is empty (line 629-644)
  - Empty instructions: Info message when instructions block is empty (line 647-661)
  - Empty preamble: Info message when preamble block is empty (line 665-679)
  - Uses related information to link conflicting tag locations
- Diagnostics update on document open, change, and active editor switch

**Completion Providers** (src/extension.ts:51-180)

*Settings Completion* (lines 51-84)
- Auto-completion for setting parameters inside `%{#setting}` blocks
- Triggers on `%` character
- Provides 15 setting parameters: university, department, term, coursecode, examname, examdate, timeallowed, numberofvestions, groups, examtype, code_name, code_numbering, includeCoverPage, paper_size, seed

*Tag Completion* (lines 86-180)
- Auto-completion for all markup tags when typing `%{#`
- Triggers on `#` character (after `%{`)
- Block tags (setting, instructions, preamble, q, o) automatically insert closing tags with cursor positioned between
- Special tags (fixed, fixed-options:A, separate-page) with inline documentation
- Each completion item shows description and example in detail view

**Hover Provider** (src/extension.ts:182-279)
- Shows documentation when hovering over any tag
- Displays tag title, description, and usage examples
- Special handling for fixed-options tags to show correct answer letter
- Explains closing tags (shows which opening tag they match)
- Markdown formatted with syntax highlighting for examples

**Status Bar** (src/extension.ts:23-26, 209-233)
- Displays real-time question and option count
- Updates on document open, change, and editor switch
- Format: "$(file-text) X questions | $(checklist) Y options"
- Hides when not in LaTeX file or when no questions/options found
- Function: `updateStatusBar()` counts `%{#q}` and `%{#o}` tags using regex

### Grammar & Syntax
- `syntaxes/exam-markup.tmLanguage.json` - TextMate grammar for syntax highlighting
- Injects into `text.tex.latex` scope
- Defines highlighting for: setting blocks, question blocks, option blocks, fixed tags, fixed-options tags, separate-page tags

### Snippets
- `snippets/exam-snippets.json` - 11 code snippets for rapid exam creation
- Key snippets: `examfull` (complete template), `exammc5` (5-option question), `exammc` (4-option question), `examfixed`, `examfixedopt`, `examseparate`

## Special Markup Tags

The extension validates and highlights these custom LaTeX comment tags. **These are the exact tags that the Exam Shuffler web app expects** - ensuring seamless compatibility:

- `%{#setting}...%{/setting}` - Exam metadata block
- `%{#q}...%{/q}` - Question content
- `%{#o}...%{/o}` - Individual option/answer
- `%{#fixed}` - Question that won't be shuffled (position and options locked)
- `%{#fixed-options:X}` - Question with fixed option order, X indicates correct answer letter (options locked, position can shuffle)
- `%{#separate-page}` - Question that appears on its own page
- `%{#instructions}...%{/instructions}` - Exam instructions
- `%{#preamble}...%{/preamble}` - Custom LaTeX preamble

**Note**: The web app's parser (in `../new-exam-shuffler/src/lib/core/parser.ts`) reads these exact tag formats. Any changes to tag names or structure would require updates to both projects.

## Configuration Settings

- `examShuffler.validateTags` (default: true) - Enable/disable tag matching validation
- `examShuffler.validateFixedOptions` (default: true) - Validate fixed-options letter matches actual options

## Key Implementation Details

**Fixed Options Validation Algorithm** (src/extension.ts:190-263)
- Searches for options between question end and next question marker
- Looks ahead for: `%{#fixed-options:X}`, `%{#fixed}`, or `\item` with question tag
- Counts `%{#o}` occurrences to determine available options
- Warns if specified letter index exceeds option count

**Tag Matching Stack Algorithm** (src/extension.ts:113-188)
- Maintains separate stacks for each tag type
- Pushes opening tags, pops on closing tags
- Reports "closing without opening" if stack empty on closing tag
- Reports "unclosed opening tag" for remaining stack items after parsing

## TypeScript Configuration

- Target: ES2020
- Module: CommonJS
- Strict mode enabled
- Source maps generated for debugging
- Root directory: `src/`
- Output directory: `out/`

## Recent Improvements (Jan 7, 2026)

**Tag Auto-completion** (v0.2.0)
- Type `%{#` to see dropdown with all available tags
- Block tags automatically include closing tags with cursor positioned between
- Special tags show helpful descriptions and examples
- Significantly speeds up template creation

**Hover Documentation** (v0.2.0)
- Hover over any tag to see detailed information
- Shows purpose, usage examples, and warnings
- Explains differences between fixed and fixed-options
- Quick reference without context switching

**Status Bar Statistics** (v0.2.0)
- Real-time question and option count in status bar
- Format: "📝 X questions | ☑ Y options"
- Updates automatically as you type
- At-a-glance progress tracking

**Enhanced Validation** (v0.2.0)
- Detects conflicting `%{#fixed}` and `%{#fixed-options}` tags (Error)
- Warns about empty question and option content
- Info messages for empty instructions/preamble blocks
- Related information links show both conflicting locations
- Prevents upload errors to web app

## Potential Future Improvements

**Current State**: The extension is production-ready with excellent syntax highlighting, comprehensive validation, snippets, auto-completion, hover docs, and status bar.

**Quick Win Enhancements** (if requested):
1. **Document Symbols** - Add outline view showing all questions for easy navigation
2. **Code Actions** - Quick fixes for common errors (close unclosed tags, fix letters, remove conflicting tags)
3. **Commands** - Add command palette actions (Insert Question, Validate Document, etc.)
4. **Folding Support** - Allow collapsing question blocks for better file navigation

**Note**: Only implement if user requests. Current functionality is complete and working well.
