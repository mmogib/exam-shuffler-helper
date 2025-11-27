# Quick Publishing Checklist

## Before You Start

1. [ ] Make sure all features are working
2. [ ] Create a GitHub account (if you don't have one)
3. [ ] Install Git: https://git-scm.com/downloads

## GitHub Publishing (Required)

### 1. Update package.json
Replace in `package.json`:
- `"publisher": "your-publisher-name"` with `"publisher": "YOUR-NAME"`
- `YOUR-USERNAME` with your GitHub username in repository URLs

### 2. Initialize and Push

```bash
cd C:\Users\mmogi\Projects\published_apps\shuffler_vscode_ext

# Initialize Git
git init
git add .
git commit -m "Initial commit: Exam Shuffler Helper v0.1.0"

# Create repository on GitHub first at: https://github.com/new
# Name it: exam-shuffler-helper

# Then push (replace YOUR-USERNAME)
git remote add origin https://github.com/YOUR-USERNAME/exam-shuffler-helper.git
git branch -M main
git push -u origin main
```

### 3. Build VSIX

```bash
npm install -g @vscode/vsce
vsce package
```

This creates: `exam-shuffler-helper-0.1.0.vsix`

### 4. Create GitHub Release

1. Go to your repository
2. Click "Releases" → "Create a new release"
3. Tag: `v0.1.0`
4. Upload the `.vsix` file
5. Publish

Done! ✅ Your extension is now on GitHub.

## VS Code Marketplace (Optional)

### 1. Setup Azure DevOps

1. Go to https://dev.azure.com
2. Sign in with Microsoft account
3. Go to User Settings → Personal Access Tokens
4. New Token:
   - Name: "VS Code Publishing"
   - Scopes: Marketplace (Manage) ✓
   - Create and SAVE THE TOKEN!

### 2. Create Publisher

```bash
vsce create-publisher YOUR-PUBLISHER-NAME
# Fill in: name, display name, email
```

### 3. Login

```bash
vsce login YOUR-PUBLISHER-NAME
# Paste your Personal Access Token
```

### 4. Update package.json

```json
"publisher": "YOUR-PUBLISHER-NAME"
```

### 5. Publish

```bash
vsce publish
```

Done! ✅ Extension is on VS Code Marketplace.

## Future Updates

```bash
# Make your changes...

# Update version
npm version patch  # 0.1.0 -> 0.1.1

# Commit
git add .
git commit -m "Version 0.1.1: Bug fixes"
git push
git push --tags

# Publish
vsce publish
```

## Quick Commands Reference

```bash
vsce package              # Build VSIX only
vsce publish             # Publish to marketplace
vsce publish patch       # Auto-bump patch and publish
vsce publish minor       # Auto-bump minor and publish
npm version patch        # Bump version in package.json
```

## Need Help?

- See `PUBLISHING_GUIDE.md` for detailed instructions
- VS Code Publishing Docs: https://code.visualstudio.com/api/working-with-extensions/publishing-extension

---

**Your extension is ready to publish! 🎉**

Start with GitHub publishing - it's simpler and doesn't require Azure DevOps setup.
