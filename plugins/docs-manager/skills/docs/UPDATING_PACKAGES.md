---
category: packages
description: External package documentation - how they work and how we use them
---

# Updating Package Documentation

You are updating the **packages** documentation for this project.

## Purpose

Package docs capture knowledge about external dependencies - both how the packages work (from official docs) and how they're used in this specific project. Good package documentation helps developers:

- Understand package capabilities without leaving the codebase
- Follow project-specific conventions for using packages
- Avoid common pitfalls and gotchas
- Onboard faster by seeing how dependencies fit together

## What to Document

For each package, document two aspects:

### Reference (How It Works)
- Core concepts and terminology
- Key APIs and patterns
- Configuration options
- Common gotchas

### Project Usage (How We Use It)
- Why this package was chosen
- Our specific configuration
- Usage patterns and conventions
- Integration points with our code

## Research Workflow

Before documenting a package, gather context to scope the documentation correctly:

### 1. Understand Intended Usage
Ask the user:
- What features/capabilities will you use from this package?
- What problem is this package solving in your project?
- Are there specific patterns or integrations you're planning?

This scoping is critical - docs are often written before the package is used, so understanding intent prevents over-documenting.

### 2. Research Rules

When gathering information from package documentation:

**Version-specific**: Document the version in package.json, not latest. APIs and features change between versions.

**Framework-specific**: Only include docs for the project's framework. If a package supports React, Vue, and Angular, only document the one being used.

**Features-in-use only**: Only document APIs and features the project actually uses (or intends to use). Skip unrelated capabilities.

**Official sources first**: Prefer official documentation over blog posts and tutorials. Official docs are authoritative and maintained.

**Note deprecations**: Flag any deprecated or experimental features being used. Include migration paths if available.

### 3. What to Skip

- Tutorials and guides for other frameworks
- Features not relevant to intended usage
- Historical context (unless it explains current design)
- Marketing content and comparisons to alternatives

### 4. Comprehensive Coverage

The goal is self-contained local documentation. Include complete API coverage for features being used - don't link out to external docs. Claude should have everything needed without external lookups.

## Structure Options

**Simple packages** - Single file when minimal docs needed:
- `.docs/packages/<package-name>.md`

**Complex packages** - Nested folders when extensive docs needed:
- `.docs/packages/<package-name>/index.md` - Overview + usage
- `.docs/packages/<package-name>/<topic>.md` - Reference docs
- Subfolders auto-generate index.md via validate command

## Guidelines

1. **Keep files focused** - Each file covers one aspect (max 500 lines)
2. **Use relative links** - Link between docs with `./filename.md`
3. **Start with index.md** - Entry point linking to detailed docs
4. **Remove template comments** - HTML comments are guidance, not content
5. **Prioritize project usage** - Usage docs are unique to your project and most valuable for context
6. **Update when deps change** - Keep docs current with dependency updates
