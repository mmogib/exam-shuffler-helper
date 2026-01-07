# Development Guide

This guide covers development, testing, publishing, and updating the Exam Shuffler Helper extension.

## Development Setup

### Prerequisites
- Node.js and npm
- VS Code
- Git

### Initial Setup
```bash
cd C:\Users\mmogi\Projects\published_apps\shuffler\shuffler_vscode_ext
npm install
```

### Development Commands
```bash
npm run compile     # Compile TypeScript
npm run watch       # Watch mode for development
npm run lint        # Run ESLint
npm run test        # Run tests
```

### Testing the Extension

#### Method 1: Extension Development Host
1. Open the project in VS Code
2. Press `F5` (or Run → Start Debugging)
3. A new VS Code window opens with the extension loaded
4. Open or create a `.tex` file to test features

#### Method 2: Install from VSIX
```bash
vsce package
```
Then in VS Code: Extensions → ... → Install from VSIX

### Feature Testing Checklist
- [ ] Syntax highlighting on all exam tags
- [ ] Snippets expand correctly (try `exammc`, `examsetting`, etc.)
- [ ] Tag validation shows errors for mismatched tags
- [ ] Fixed-options validation warns on invalid letters
- [ ] Auto-completion works in `%{#setting}` blocks

## Building & Packaging

### Install vsce
```bash
npm install -g @vscode/vsce
```

### Build VSIX Package
```bash
vsce package
```
Creates: `exam-shuffler-helper-X.X.X.vsix`

## Publishing

### First Time: GitHub Publishing

#### 1. Update package.json
Replace placeholder values:
```json
"publisher": "your-publisher-name",
"repository": {
  "url": "https://github.com/YOUR-USERNAME/exam-shuffler-helper"
}
```

#### 2. Create GitHub Repository
1. Go to https://github.com/new
2. Name: `exam-shuffler-helper`
3. Create repository (don't initialize with README)

#### 3. Push to GitHub
```bash
git init
git add .
git commit -m "Initial commit"
git remote add origin https://github.com/YOUR-USERNAME/exam-shuffler-helper.git
git branch -M main
git push -u origin main
```

#### 4. Create GitHub Release
1. Go to repository → Releases → Create new release
2. Tag: `v0.1.0`
3. Upload the `.vsix` file
4. Publish release

### First Time: VS Code Marketplace

#### 1. Setup Azure DevOps
1. Go to https://dev.azure.com
2. Sign in with Microsoft account
3. User Settings → Personal Access Tokens → New Token
4. Name: "VS Code Publishing"
5. Scopes: **Marketplace (Manage)** ✓
6. Create and **save the token**

#### 2. Create Publisher
```bash
vsce create-publisher YOUR-PUBLISHER-NAME
```
Provide: name, display name, email

#### 3. Login
```bash
vsce login YOUR-PUBLISHER-NAME
```
Paste your Personal Access Token

#### 4. Update package.json
```json
"publisher": "YOUR-PUBLISHER-NAME"
```

#### 5. Publish
```bash
vsce publish
```

## Updating the Extension

### Quick Update (Most Common)
```bash
# 1. Make your changes
# 2. Update CHANGELOG.md
# 3. Publish with version bump
vsce publish patch    # 0.1.0 → 0.1.1 (bug fixes)
vsce publish minor    # 0.1.0 → 0.2.0 (new features)
vsce publish major    # 0.1.0 → 1.0.0 (breaking changes)
```

### Manual Version Control
```bash
# Option 1: npm
npm version patch
vsce publish

# Option 2: Edit package.json manually
# Change "version" field
vsce publish
```

### Update with Git
```bash
git add .
git commit -m "Version X.X.X: Description"
git push
git tag vX.X.X
git push origin vX.X.X
```

## Common Update Scenarios

### Adding a Snippet
1. Edit `snippets/exam-snippets.json`
2. Update CHANGELOG.md
3. Run `vsce publish patch`

### Fixing Validation Bug
1. Edit `src/extension.ts`
2. Test with F5
3. Update CHANGELOG.md
4. Run `vsce publish patch`

### Updating Documentation
1. Edit README.md
2. Update CHANGELOG.md
3. Run `vsce publish patch`

## Quick Reference

### Version Bumping
| Command | Version Change | Use For |
|---------|---------------|---------|
| `vsce publish patch` | 0.1.0 → 0.1.1 | Bug fixes, small tweaks |
| `vsce publish minor` | 0.1.0 → 0.2.0 | New features, additions |
| `vsce publish major` | 0.1.0 → 1.0.0 | Breaking changes |

### Useful Commands
```bash
vsce package              # Build VSIX only (no publish)
vsce publish              # Publish with current version
vsce ls                   # List packaged files
npm run compile           # Compile TypeScript
npm run watch             # Watch for changes
npm run lint              # Check code quality
```

## Troubleshooting

### Extension not loading in dev mode?
- Run `npm run compile`
- Check Debug Console (View → Debug Console)

### Snippets not working?
- Ensure file language is set to LaTeX
- Check status bar (bottom right)

### Validation not showing?
- Check settings: `examShuffler.validateTags` and `examShuffler.validateFixedOptions`
- Save the file

### "Not logged in" error?
```bash
vsce login YOUR-PUBLISHER-NAME
```

### "Version already exists" error?
Bump the version:
```bash
vsce publish patch
```

### Compilation failed?
```bash
npm run compile
# Fix TypeScript errors shown
```

## Marketplace Links

**Management Console:**
```
https://marketplace.visualstudio.com/manage/publishers/YOUR-PUBLISHER-NAME
```

**Public Extension Page:**
```
https://marketplace.visualstudio.com/items?itemName=YOUR-PUBLISHER-NAME.exam-shuffler-helper
```

## Resources

- [VS Code Extension API](https://code.visualstudio.com/api)
- [Publishing Extensions](https://code.visualstudio.com/api/working-with-extensions/publishing-extension)
- [vsce Documentation](https://github.com/microsoft/vscode-vsce)
- [Extension Marketplace](https://marketplace.visualstudio.com/vscode)

## Pre-Publishing Checklist

Before first publish:
- [ ] Update `publisher` in package.json
- [ ] Update repository URLs in package.json
- [ ] Update README.md (replace placeholders)
- [ ] Test all features
- [ ] Update CHANGELOG.md
- [ ] LICENSE file present
- [ ] Build and test VSIX locally

## Tips

1. **Always update CHANGELOG.md** - Users appreciate knowing what changed
2. **Test before publishing** - Press F5 to test thoroughly
3. **Use semantic versioning** - Makes sense to users
4. **Keep updates focused** - Easier to test and safer
5. **Monitor feedback** - Check reviews and issues after updates
