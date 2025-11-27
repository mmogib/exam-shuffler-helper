@echo off
echo ========================================
echo Exam Shuffler Helper - Pre-Publish Check
echo ========================================
echo.

echo Checking files...
echo.

if exist "package.json" (
    echo [OK] package.json exists
) else (
    echo [FAIL] package.json missing
)

if exist "README.md" (
    echo [OK] README.md exists
) else (
    echo [FAIL] README.md missing
)

if exist "LICENSE" (
    echo [OK] LICENSE exists
) else (
    echo [FAIL] LICENSE missing
)

if exist "src\extension.ts" (
    echo [OK] Extension source code exists
) else (
    echo [FAIL] Extension source missing
)

if exist "out\extension.js" (
    echo [OK] Extension compiled
) else (
    echo [WARN] Extension not compiled - run: npm run compile
)

if exist "node_modules" (
    echo [OK] Dependencies installed
) else (
    echo [FAIL] Dependencies missing - run: npm install
)

echo.
echo ========================================
echo Manual Checks Required:
echo ========================================
echo.
echo 1. Open package.json and verify:
echo    - publisher is set (not "your-publisher-name")
echo    - repository URL has your GitHub username
echo.
echo 2. Open README.md and verify:
echo    - All YOUR-USERNAME placeholders are replaced
echo.
echo 3. Test the extension:
echo    - Press F5 to launch Extension Development Host
echo    - Try all snippets and validation features
echo.
echo ========================================
echo Next Steps:
echo ========================================
echo.
echo 1. Update package.json with your info
echo 2. Update README.md with your GitHub username
echo 3. Follow QUICK_PUBLISH.md for GitHub publishing
echo 4. Follow PUBLISHING_GUIDE.md for VS Code Marketplace
echo.
echo ========================================

pause
