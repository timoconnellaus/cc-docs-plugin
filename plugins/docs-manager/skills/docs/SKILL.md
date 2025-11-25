---
name: docs
description: Manages and injects documentation context when users ask about architecture docs, package documentation, or project procedures. Use when users want to create, update, or view project documentation.
---
# Documentation Context Skill

This skill helps you create, manage, and validate project documentation that gets automatically injected into Claude Code sessions based on keywords and file patterns.

## IMPORTANT: CLI-First Workflow

**Before writing or modifying ANY documentation, you MUST run the appropriate CLI command first:**

| Task | Run First | Why |
|------|-----------|-----|
| Create/update architecture docs | `bun run ./src/cli.ts update architecture` | Shows current state, coverage gaps, and templates |
| Create/update package docs | `bun run ./src/cli.ts update packages` | Shows current state, coverage gaps, and templates |
| View available templates | `bun run ./src/cli.ts template list` | Lists all template categories |
| After writing docs | `bun run ./src/cli.ts validate` | Validates structure and generates index |

**Never write documentation without first running `bun run ./src/cli.ts update <category>` to understand what exists and what's needed.**

## Quick Start

1. Run `bun run ./src/cli.ts update <category>` to see current state and templates
2. Create the `.docs/` directory at your project root (if needed)
3. Write focused documentation files (max 500 lines each) based on templates
4. Run `bun run ./src/cli.ts validate` to check structure and generate index

## CLI Commands

The CLI source is located at `./src/cli.ts`. Run commands with `bun run ./src/cli.ts <command>`.

### List Available Templates

```bash
# List all template categories
bun run ./src/cli.ts template list

# List templates in a specific category
bun run ./src/cli.ts template list architecture
bun run ./src/cli.ts template list packages
```

### Show Template Content

```bash
# Show the main index.md template for a category
bun run ./src/cli.ts template show architecture

# Show a specific sub-template
bun run ./src/cli.ts template show architecture components
bun run ./src/cli.ts template show architecture data-flow
```

### Validate Documentation

```bash
# Validate docs in default location (.docs/)
bun run ./src/cli.ts validate

# Validate docs in custom location
bun run ./src/cli.ts validate path/to/.docs
```

Validation:
- Checks all validation rules (line count, link format, keywords, globs, etc.)
- Reports errors and warnings with suggestions
- On success: generates `.docs/docs.md` index file
- On success: injects documentation section into `CLAUDE.md`

### Update Documentation (AI-Assisted)

```bash
# Get a prompt for updating architecture docs
bun run ./src/cli.ts update architecture

# Get a prompt for updating packages docs
bun run ./src/cli.ts update packages
```

This outputs a comprehensive prompt with current state, templates, and coverage analysis.

## Directory Structure

```
project-root/
├── CLAUDE.md                    # Auto-updated with docs section
└── .docs/
    ├── docs.md                  # Auto-generated index (do not edit)
    ├── architecture/
    │   ├── index.md             # Main architecture overview (required)
    │   ├── components.md        # Component details (optional)
    │   ├── data-flow.md         # Data flow documentation (optional)
    │   └── decisions.md         # Architecture decisions (optional)
    └── packages/
        ├── lodash.md            # Simple package (single file)
        └── react/               # Complex package (directory)
            ├── index.md         # Package overview (required)
            ├── api.md           # API reference (optional)
            └── patterns.md      # Usage patterns (optional)
```

## File Requirements

### General Requirements

- **Maximum 500 lines** per file (excluding frontmatter)
- **Use `.docs/` prefix** for all internal links: `[Link](.docs/path/to/file.md)`
- **Remove HTML comments** from templates before finalizing

### Architecture Files

Architecture files document system design. Start with `index.md`:

```markdown
# Architecture

## Overview
High-level description of the system.

## Key Components
- [API Gateway](.docs/architecture/components.md#api-gateway)
- [Auth Service](.docs/architecture/components.md#auth-service)

## Technology Stack
- TypeScript / Node.js
- PostgreSQL
- Redis

## Related Documentation
- [Components](.docs/architecture/components.md)
- [Data Flow](.docs/architecture/data-flow.md)
```

### Package Files

Package files require specific frontmatter fields:

```yaml
---
title: Package Name
description: Brief description of what the package does
usage: How we use this package in our project
---
```

**Simple packages** (single file): `.docs/packages/<name>.md`

**Complex packages** (directory): `.docs/packages/<name>/index.md` with sub-pages

## Frontmatter Reference

### Optional Fields (All Files)

```yaml
---
keywords: [auth, authentication, login]  # Triggers injection when user mentions these terms
globs: [src/auth/**/*.ts, lib/auth.js]   # Triggers injection when user edits matching files
---
```

### Required Fields (Package Root Files Only)

```yaml
---
title: Package Name                       # Display name in docs.md
description: What the package does        # Shown in docs.md summary
usage: How we use it in this project      # Project-specific usage note
---
```

## Validation Rules

The validate command checks:

| Rule | Severity | Description |
|------|----------|-------------|
| `line-count` | Error | Files must be 500 lines or fewer |
| `link-format` | Error | Links must use `.docs/` prefix |
| `relative-paths` | Error | No absolute paths in links |
| `keywords` | Error | If present, must be non-empty string array |
| `globs` | Error | If present, must be non-empty string array |
| `subfolder-index` | Warning | Subfolders should have index.md |
| `package-frontmatter` | Warning | Package roots need title/description/usage |

## Context Injection

Documentation is automatically injected into Claude Code sessions via hooks:

1. **Keyword matching** (UserPromptSubmit hook): When user prompts contain words matching a doc's `keywords` frontmatter
2. **Glob matching** (PostToolUse hook): When user edits files matching a doc's `globs` frontmatter

Each doc is injected only once per session to avoid repetition.

## Workflow Examples

### Creating New Architecture Docs

```bash
# 1. View the architecture template structure
bun run ./src/cli.ts template list architecture

# 2. View the main template
bun run ./src/cli.ts template show architecture

# 3. Create the directory and copy template content
mkdir -p .docs/architecture

# 4. Create index.md based on template (fill in your content)
# 5. Add sub-pages as needed (components.md, data-flow.md, etc.)

# 6. Validate and generate index
bun run ./src/cli.ts validate
```

### Adding Package Documentation

```bash
# 1. View package template options
bun run ./src/cli.ts template show packages

# 2. For simple packages, create single file:
#    .docs/packages/lodash.md

# 3. For complex packages, create directory:
#    .docs/packages/react/index.md
#    .docs/packages/react/api.md

# 4. Ensure frontmatter includes title, description, usage

# 5. Validate
bun run ./src/cli.ts validate
```

### Updating Existing Docs

```bash
# Get AI-assisted update prompt with current state analysis
bun run ./src/cli.ts update architecture

# This outputs:
# - Update guidelines
# - Current state (existing files and line counts)
# - Template reference (full index.md template)
# - Coverage analysis (what exists vs. available templates)
```

## Template Categories

Currently available template categories:

- **architecture** - System design, components, decisions, data flow
- **packages** - External package documentation (simple and complex structures)

View all sub-templates with `bun run ./src/cli.ts template list <category>`.
