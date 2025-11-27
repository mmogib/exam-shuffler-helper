# Quick Update Guide

Simple steps for updating your Exam Shuffler Helper extension.

## 🚀 Quick Update (Most Common)

When you want to release a small update (bug fixes, minor improvements):

```bash
cd C:\Users\mmogi\Projects\published_apps\shuffler_vscode_ext

# 1. Make your changes (edit files, fix bugs, add features)

# 2. Update CHANGELOG.md with what changed

# 3. Publish (automatically bumps version 0.1.0 -> 0.1.1)
vsce publish patch
```

That's it! Your extension is updated on the VS Code Marketplace. ✅

## 📝 Update Types

### Patch Update (Bug fixes)
```bash
vsce publish patch    # 0.1.0 -> 0.1.1
```
Use for: Bug fixes, typo corrections, small improvements

### Minor Update (New features)
```bash
vsce publish minor    # 0.1.0 -> 0.2.0
```
Use for: New snippets, new features, additions

### Major Update (Breaking changes)
```bash
vsce publish major    # 0.1.0 -> 1.0.0
```
Use for: Complete rewrites, breaking changes

## 📋 Complete Update Workflow

For a more careful approach:

```bash
# 1. Make your changes
# (edit your files)

# 2. Test the extension
# Press F5 in VS Code to test

# 3. Update CHANGELOG.md
# Add your changes under a new version

# 4. Compile (optional - publish does this automatically)
npm run compile

# 5. Publish
vsce publish patch

# Done! ✅
```

## 🔄 Common Update Scenarios

### Adding a New Snippet

```bash
# 1. Edit snippets/exam-snippets.json
# Add your new snippet

# 2. Update CHANGELOG.md
echo "### Added
- New snippet for XYZ" >> CHANGELOG.md

# 3. Publish
vsce publish patch
```

### Fixing a Bug in Validation

```bash
# 1. Edit src/extension.ts
# Fix the bug

# 2. Update CHANGELOG.md
echo "### Fixed
- Fixed validation bug for XYZ" >> CHANGELOG.md

# 3. Publish
vsce publish patch
```

### Updating Documentation

```bash
# 1. Edit README.md
# Update your documentation

# 2. Update CHANGELOG.md
echo "### Changed
- Updated documentation" >> CHANGELOG.md

# 3. Publish
vsce publish patch
```

## 📦 Manual Version Control (Optional)

If you want to control the version number yourself:

```bash
# 1. Edit package.json manually
# Change: "version": "0.1.0" to "version": "0.1.1"

# 2. Update CHANGELOG.md

# 3. Publish without version bump
vsce publish
```

Or use npm:

```bash
# Bump version
npm version patch    # Updates package.json

# Publish
vsce publish
```

## 🎯 Quick Reference

| Command | Version Change | Use When |
|---------|---------------|----------|
| `vsce publish patch` | 0.1.0 → 0.1.1 | Bug fixes, small tweaks |
| `vsce publish minor` | 0.1.0 → 0.2.0 | New features, new snippets |
| `vsce publish major` | 0.1.0 → 1.0.0 | Breaking changes, rewrites |
| `vsce publish` | No change | Already bumped version manually |

## 📊 Check Your Extension

After publishing, check:

**Marketplace Management:**
```
https://marketplace.visualstudio.com/manage/publishers/kfupm-mshahrani
```

**Public Page:**
```
https://marketplace.visualstudio.com/items?itemName=kfupm-mshahrani.exam-shuffler-helper
```

## ⏱️ Update Timing

- Updates appear on marketplace **immediately** after publishing
- Users get updates **automatically** (if auto-update is enabled)
- Or they can manually update in Extensions view

## 🐛 Troubleshooting

**Error: "Not logged in"**
```bash
vsce login kfupm-mshahrani
# Paste your Personal Access Token
```

**Error: "Version already exists"**
```bash
# You need to bump the version
vsce publish patch
```

**Error: "Compilation failed"**
```bash
# Fix TypeScript errors first
npm run compile
# Check for errors, fix them, then publish
```

## 💡 Pro Tips

1. **Always update CHANGELOG.md** - Users appreciate knowing what changed
2. **Test before publishing** - Press F5 to test in Extension Development Host
3. **Use semantic versioning** - patch/minor/major makes sense to users
4. **Keep updates small** - Easier to test and safer for users
5. **Check statistics** - Monitor downloads and ratings after updates

## 🔮 Future: Adding GitHub (Optional)

If you want to also push to GitHub when updating:

```bash
# After vsce publish patch

git add .
git commit -m "Version 0.1.1"
git push
git tag v0.1.1
git push origin v0.1.1
```

See `PUBLISHING_GUIDE.md` for GitHub setup details.

---

**That's it!** Keep this file handy for quick reference when updating. 🚀
