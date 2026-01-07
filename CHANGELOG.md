# Change Log

All notable changes to the "Exam Shuffler Helper" extension will be documented in this file.

## [0.2.0] - 2026-01-07

### Added
- Tag auto-completion: Type `%{#` to see dropdown with all available tags
  - Block tags (`setting`, `q`, `o`, etc.) automatically include closing tags
  - Special tags (`fixed`, `fixed-options:A`, `separate-page`) with descriptions
  - Each completion shows helpful documentation and examples
- Hover documentation: Hover over any tag to see detailed information
  - Shows tag purpose, usage examples, and important warnings
  - Explains differences between `fixed` and `fixed-options`
  - Shows which closing tag matches which opening tag
- Status bar statistics: Real-time question and option count
  - Displays count in bottom status bar (e.g., "📝 10 questions | ☑ 45 options")
  - Updates automatically as you type
  - Hides when not working with LaTeX files
- Enhanced validation: Detect conflicting tags and empty content
  - Error for conflicting `%{#fixed}` and `%{#fixed-options}` on same question
  - Warning for empty questions and options
  - Info messages for empty instructions/preamble blocks
  - Related information links show both conflicting tag locations

### Improved
- Enhanced developer experience with inline documentation
- Better discoverability of available tags and their usage
- At-a-glance progress tracking while creating exams
- Comprehensive validation prevents upload errors to web app

## [0.1.2] - 2024-11-27

### Fixed
- Fixed validation for `%{#fixed-options:X}` tags - now correctly counts options and detects when the answer letter exceeds available options

## [0.1.1] - 2024-11-27

### Added
- Added complete exam template snippet (`examfull`)
- Added instructions block snippet (`examinstructions`)
- Added preamble block snippet (`exampreamble`)
- Added multiple choice question with 5 options snippet (`exammc5`)
- Updated settings snippet to match template format with tabs

## [0.1.0] - 2024-11-27

### Added
- Initial release of Exam Shuffler Helper
- Syntax highlighting for exam markup tags:
  - Question blocks (`%{#q}...%{/q}`)
  - Option blocks (`%{#o}...%{/o}`)
  - Settings block (`%{#setting}...%{/setting}`)
  - Instructions block (`%{#instructions}...%{/instructions}`)
  - Preamble block (`%{#preamble}...%{/preamble}`)
  - Fixed position tag (`%{#fixed}`)
  - Fixed options tag (`%{#fixed-options:X}`)
  - Separate page tag (`%{#separate-page}`)
- Code snippets for common patterns:
  - Complete exam template with all structure
  - Complete exam settings block
  - Instructions block
  - Preamble block
  - Question and option blocks
  - Multiple choice questions (4 and 5 options)
  - Fixed position questions
  - Fixed options questions
  - Separate page questions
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
