---
category: architecture
description: System design, components, and architectural decisions
---

# Updating Architecture Documentation

You are updating the **architecture** documentation for this project.

## Purpose

Architecture docs capture the system design, component relationships, data flow, and key decisions that shaped the system. Good architecture documentation helps developers understand:

- How the system is structured
- Why certain design choices were made
- How components interact with each other
- Where to find specific functionality

## What to Document

Focus on these areas when creating or updating architecture docs:

- **System overview** - High-level description of what the system does and who uses it
- **Key components** - Major modules/services and their responsibilities
- **Component interactions** - How parts of the system communicate
- **Technology stack** - Languages, frameworks, databases, and infrastructure
- **Data flow** - How data moves through the system
- **Architectural decisions** - Important choices and their rationale (ADR style)

## Guidelines

When writing architecture documentation:

1. **Keep files focused** - Each file should cover one aspect (max 50 lines for validation)
2. **Use relative links** - Link between docs with `./filename.md`
3. **Start with index.md** - This is the entry point that links to detailed docs
4. **Remove template comments** - HTML comments in templates are guidance, not final content
5. **Focus on "why"** - Explain rationale, not just what exists
6. **Keep it current** - Update docs when the architecture changes
