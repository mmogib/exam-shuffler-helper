# Publishing Guide

This guide will walk you through publishing the Exam Shuffler Helper extension to both GitHub and the VS Code Marketplace.

## Prerequisites

- Git installed on your system
- GitHub account
- Azure DevOps account (for VS Code Marketplace)
- Node.js and npm installed

## Step 1: Prepare for GitHub

### 1.1 Update package.json

Replace the placeholder URLs in `package.json`:

```json
"publisher": "YOUR-ACTUAL-PUBLISHER-NAME",
"repository": {
  "type": "git",
  "url": "https://github.com/YOUR-GITHUB-USERNAME/exam-shuffler-helper"
},
"bugs": {
  "url": "https://github.com/YOUR-GITHUB-USERNAME/exam-shuffler-helper/issues"
},
"homepage": "https://github.com/YOUR-GITHUB-USERNAME/exam-shuffler-helper#readme"
```

### 1.2 Update README.md

Replace `YOUR-USERNAME` with your actual GitHub username in the README.md file.

## Step 2: Push to GitHub

### 2.1 Initialize Git Repository

```bash
cd C:\Users\mmogi\Projects\published_apps\shuffler_vscode_ext
git init
```

### 2.2 Create GitHub Repository

1. Go to https://github.com/new
2. Repository name: `exam-shuffler-helper`
3. Description: "VS Code extension for LaTeX exam template markup"
4. Choose: Public
5. Do NOT initialize with README (we already have one)
6. Click "Create repository"

### 2.3 Add and Commit Files

```bash
git add .
git commit -m "Initial commit: Exam Shuffler Helper v0.1.0"
```

### 2.4 Add Remote and Push

Replace `YOUR-GITHUB-USERNAME` with your actual username:

```bash
git remote add origin https://github.com/YOUR-GITHUB-USERNAME/exam-shuffler-helper.git
git branch -M main
git push -u origin main
```

## Step 3: Create a Release on GitHub

1. Go to your repository on GitHub
2. Click "Releases" → "Create a new release"
3. Tag version: `v0.1.0`
4. Release title: `v0.1.0 - Initial Release`
5. Description:
   ```markdown
   ## Features
   - Syntax highlighting for exam markup tags
   - 11 code snippets for rapid exam creation
   - Real-time tag validation
   - Fixed-options letter validation
   - Auto-completion for settings parameters
   
   ## Installation
   Download the .vsix file below and install via VS Code.
   ```
6. Build the VSIX (see next section) and attach it to the release
7. Click "Publish release"

## Step 4: Build VSIX Package

### 4.1 Install vsce

```bash
npm install -g @vscode/vsce
```

### 4.2 Build the Package

```bash
cd C:\Users\mmogi\Projects\published_apps\shuffler_vscode_ext
vsce package
```

This creates `exam-shuffler-helper-0.1.0.vsix`

### 4.3 Test the VSIX

1. In VS Code: Extensions → ... → Install from VSIX
2. Select the generated `.vsix` file
3. Test all features to ensure everything works

## Step 5: Publish to VS Code Marketplace (Optional)

### 5.1 Create Azure DevOps Account

1. Go to https://dev.azure.com
2. Sign in with your Microsoft account
3. Create a new organization if needed

### 5.2 Create Personal Access Token

1. Go to https://dev.azure.com/YOUR-ORG/_usersSettings/tokens
2. Click "New Token"
3. Name: "VS Code Extension Publishing"
4. Organization: All accessible organizations
5. Scopes: Custom defined → Marketplace → **Manage**
6. Click "Create"
7. **SAVE THE TOKEN** (you won't see it again!)

### 5.3 Create Publisher

First time only:

```bash
vsce create-publisher YOUR-PUBLISHER-NAME
```

Fill in:
- Publisher name (lowercase, no spaces)
- Display name
- Email

### 5.4 Login

```bash
vsce login YOUR-PUBLISHER-NAME
```

Enter your Personal Access Token when prompted.

### 5.5 Update package.json

Update the publisher field in `package.json`:

```json
"publisher": "YOUR-ACTUAL-PUBLISHER-NAME"
```

### 5.6 Publish

```bash
vsce publish
```

This will:
1. Compile the TypeScript
2. Package the extension
3. Publish to the marketplace

The extension will be available at:
`https://marketplace.visualstudio.com/items?itemName=YOUR-PUBLISHER-NAME.exam-shuffler-helper`

## Step 6: Update Version

For future releases:

### 6.1 Update CHANGELOG.md

Add new changes under a new version header.

### 6.2 Bump Version

```bash
# Patch version (0.1.0 -> 0.1.1)
npm version patch

# Minor version (0.1.0 -> 0.2.0)
npm version minor

# Major version (0.1.0 -> 1.0.0)
npm version major
```

### 6.3 Commit and Push

```bash
git add .
git commit -m "Bump version to X.X.X"
git push
git push --tags
```

### 6.4 Publish Update

```bash
vsce publish
```

## Common Commands

```bash
# Package without publishing
vsce package

# Publish patch update
vsce publish patch

# Publish minor update
vsce publish minor

# Publish major update
vsce publish major

# Unpublish (use with caution!)
vsce unpublish YOUR-PUBLISHER-NAME.exam-shuffler-helper
```

## Troubleshooting

### Error: "Make sure to edit the README.md"

vsce requires a proper README. Make sure your README.md has substantial content.

### Error: "Publisher not found"

Run `vsce create-publisher` first or check your publisher name.

### Error: "Personal Access Token is invalid"

1. Create a new token in Azure DevOps
2. Ensure "Marketplace (Manage)" scope is selected
3. Run `vsce login` again

### Files too large

Add large files to `.vscodeignore` to exclude them from the package.

## Resources

- [VS Code Extension Publishing](https://code.visualstudio.com/api/working-with-extensions/publishing-extension)
- [vsce Documentation](https://github.com/microsoft/vscode-vsce)
- [Extension Marketplace](https://marketplace.visualstudio.com/vscode)

## Checklist

Before publishing:

- [ ] All tests pass
- [ ] README is complete and accurate
- [ ] CHANGELOG is updated
- [ ] Version number is bumped
- [ ] package.json has correct URLs and publisher
- [ ] LICENSE file is present
- [ ] .vscodeignore excludes unnecessary files
- [ ] Extension works when installed from VSIX
- [ ] All snippets tested
- [ ] Validation features tested
- [ ] Screenshots added (optional but recommended)

## Next Steps

After publishing:

1. ✅ Share on social media
2. ✅ Add to your CV/portfolio
3. ✅ Monitor issues and feedback
4. ✅ Plan future features
5. ✅ Engage with users

Good luck! 🚀
