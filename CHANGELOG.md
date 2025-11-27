# Change Log

All notable changes to the "Exam Shuffler Helper" extension will be documented in this file.

## [0.1.0] - 2024-11-27

### Added
- Initial release of Exam Shuffler Helper
- Syntax highlighting for exam markup tags:
  - Question blocks (`%{#q}...%{/q}`)
  - Option blocks (`%{#o}...%{/o}`)
  - Settings block (`%{#setting}...%{/setting}`)
  - Fixed position tag (`%{#fixed}`)
  - Fixed options tag (`%{#fixed-options:X}`)
  - Separate page tag (`%{#separate-page}`)
- Code snippets for common patterns:
  - Complete exam settings block
  - Question and option blocks
  - Multiple choice questions
  - Fixed position questions
  - Questions with images
- Tag validation:
  - Validates matching opening/closing tags
  - Reports unclosed tags
  - Reports closing tags without opening tags
- Fixed-options validation:
  - Validates that answer letter corresponds to an actual option
  - Warns if letter exceeds available options
- Auto-completion for setting parameters within `%{#setting}` blocks
- Configurable validation settings

### Features
- Works with standard `.tex` files
- Real-time validation as you type
- Helpful error messages with precise locations
- Integration with VS Code's diagnostic system

## [Unreleased]

### Planned Features
- Quick fixes for common errors
- Folding support for tag blocks
- Outline view showing all questions
- Jump to question navigation
- Statistics panel (question count, option distribution)
