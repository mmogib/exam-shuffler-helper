# Exam Markup Quick Reference

## Tag Overview

### Settings Block
Defines exam metadata and configuration.

```latex
%{#setting}
%university=Your University Name
%department=Department Name
%term=Fall 2024
%coursecode=MATH 101
%examname=Midterm Exam
%examdate=October 15, 2024
%timeallowed=90 minutes
%numberofvestions=4
%groups=20
%examtype=Multiple Choice
%code_name=A
%code_numbering=ALPHA
%includeCoverPage=yes
%paper_size=A4
%seed=fall2024_midterm_auto
%{/setting}
```

### Question Block
Wraps the question text.

```latex
%{#q}
What is the capital of France?
%{/q}
```

### Option Block
Wraps each answer option.

```latex
%{#o}
Paris
%{/o}
```

**Note:** The first option is always considered the correct answer (unless using `%{#fixed-options:X}`).

### Fixed Position Tag
Forces a question to always appear in the same position with the same option order.

```latex
%{#fixed}
```

**Use case:** Student ID questions, instructions, or questions that must not be randomized.

### Fixed Options Tag
Keeps option order fixed and specifies which letter is correct.

```latex
%{#fixed-options:B}
```

**Parameters:**
- `A`, `B`, `C`, `D`, etc. - The letter of the correct answer

**Use case:** Questions where option order matters (e.g., "All of the above", "None of the above").

### Separate Page Tag
Places a question on its own page.

```latex
%{#separate-page}
```

**Use case:** Complex questions needing extra space for diagrams, calculations, or detailed explanations.

## Complete Examples

### Basic Multiple Choice Question
```latex
\item
%{#q}
What is $2 + 2$?
%{/q}

  \begin{enumerate}
    \item
    %{#o}
    4
    %{/o}
    \item
    %{#o}
    3
    %{/o}
    \item
    %{#o}
    5
    %{/o}
    \item
    %{#o}
    22
    %{/o}
  \end{enumerate}
```

### Fixed Position Question
```latex
\item
%{#fixed}
%{#q}
Write your student ID in the answer sheet.
%{/q}

  \begin{enumerate}
    \item
    %{#o}
    Fill in your ID number
    %{/o}
  \end{enumerate}
```

### Fixed Options Question (Correct = C)
```latex
\item
%{#fixed-options:C}
%{#q}
Which statement is true?
%{/q}

  \begin{enumerate}
    \item
    %{#o}
    Statement A is false
    %{/o}
    \item
    %{#o}
    Statement B is false
    %{/o}
    \item
    %{#o}
    Statement C is true
    %{/o}
    \item
    %{#o}
    All of the above
    %{/o}
  \end{enumerate}
```

### Question on Separate Page
```latex
\item
%{#separate-page}
%{#q}
Solve the following system of equations:
\begin{align*}
2x + 3y &= 7 \\
4x - y &= 5
\end{align*}
Show all your work.
%{/q}

  \begin{enumerate}
    \item
    %{#o}
    $x = 2, y = 1$
    %{/o}
    \item
    %{#o}
    $x = 1, y = 2$
    %{/o}
    \item
    %{#o}
    $x = 3, y = 1$
    %{/o}
  \end{enumerate}
```

### Question with Image
```latex
\item
%{#q}
    \begin{minipage}[t][10cm][t]{0.5\textwidth}
    Based on the graph shown, which function is represented?
    \end{minipage}
    \begin{minipage}[t][5cm][t]{0.5\textwidth}
    \vspace*{0.5cm}\hspace*{1cm}%
    \includegraphics[width=70mm,height=80mm]{function-graph}
    \end{minipage}
%{/q}

  \begin{enumerate}
    \item
    %{#o}
    $f(x) = x^2$
    %{/o}
    \item
    %{#o}
    $f(x) = 2x$
    %{/o}
    \item
    %{#o}
    $f(x) = \sin(x)$
    %{/o}
  \end{enumerate}
```

## Rules and Best Practices

### Tag Matching
✅ **Correct:**
```latex
%{#q}
Question text
%{/q}
```

❌ **Wrong:**
```latex
%{#q}
Question text
```
*Error: Unclosed tag*

❌ **Wrong:**
```latex
Question text
%{/q}
```
*Error: Closing tag without opening*

### Option Ordering
- **First option = Correct answer** (default behavior)
- Unless using `%{#fixed-options:X}` to specify a different correct answer

### Settings Parameters
Required parameters (recommended):
- `university`
- `department`
- `coursecode`
- `examname`
- `numberofvestions`

Optional parameters:
- `term`
- `examdate`
- `timeallowed`
- `groups`
- `examtype`
- `code_name`
- `code_numbering`
- `includeCoverPage`
- `paper_size`
- `seed`

### LaTeX Integration
The exam markup works seamlessly with LaTeX:
- Use any LaTeX commands inside question and option blocks
- Include math with `$...$` or `$$...$$`
- Add images with `\includegraphics`
- Use environments like `align`, `enumerate`, `itemize`

## VS Code Extension Features

### Snippets
| Prefix | Description |
|--------|-------------|
| `examsetting` | Complete settings block |
| `examq` | Question block |
| `examo` | Option block |
| `exammc` | Multiple choice question (4 options) |
| `examfixed` | Fixed position question |
| `examfixedopt` | Fixed options question |
| `examseparate` | Separate page question |
| `examimg` | Question with image |

### Validation
The extension automatically checks:
- ✓ All opening tags have closing tags
- ✓ No closing tags without opening tags
- ✓ Fixed-options letter matches available options

### Syntax Highlighting
Different colors for:
- Setting parameters and values
- Question tags
- Option tags
- Special tags (fixed, fixed-options, separate-page)
- Answer letters in fixed-options

## Common Patterns

### True/False Questions
```latex
\item
%{#q}
The Earth is flat.
%{/q}

  \begin{enumerate}
    \item
    %{#o}
    False
    %{/o}
    \item
    %{#o}
    True
    %{/o}
  \end{enumerate}
```

### "All/None of the Above" Questions
Use `%{#fixed-options:X}` to prevent shuffling:

```latex
\item
%{#fixed-options:D}
%{#q}
Which are prime numbers?
%{/q}

  \begin{enumerate}
    \item
    %{#o}
    2 and 3
    %{/o}
    \item
    %{#o}
    5 and 7
    %{/o}
    \item
    %{#o}
    11 and 13
    %{/o}
    \item
    %{#o}
    All of the above
    %{/o}
  \end{enumerate}
```

### Questions with Multiple Correct Answers
Choose one as "most correct" and make it the first option:

```latex
\item
%{#q}
Which is the BEST method to solve this problem?
%{/q}

  \begin{enumerate}
    \item
    %{#o}
    Integration by parts (best method)
    %{/o}
    \item
    %{#o}
    Substitution (also works but harder)
    %{/o}
    \item
    %{#o}
    Numerical approximation (works but less accurate)
    %{/o}
  \end{enumerate}
```

## Tips
1. Always close your tags
2. Keep questions concise and clear
3. Use `%{#fixed}` sparingly - only when absolutely necessary
4. Test your markup with the VS Code extension before generating exams
5. Use descriptive image names for easier maintenance
6. Add comments using standard LaTeX `%` for notes that won't be in the final exam
