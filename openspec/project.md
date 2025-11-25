# Project Context

## Purpose
A Claude Code plugin for managing and injecting documentation context (architecture, packages, procedures) into Claude Code sessions. The plugin provides a CLI tool and skill that helps Claude Code understand project documentation during conversations.

## Tech Stack
- **Runtime**: Bun (JavaScript/TypeScript runtime and bundler)
- **Language**: TypeScript (strict mode, ESNext target)
- **Build**: Bun's native compiler (`bun build --compile` for standalone binary)
- **Module System**: ESM (`"type": "module"`)

## Project Conventions

### Code Style
- TypeScript with strict mode enabled
- ESNext syntax and module resolution
- Shebang `#!/usr/bin/env bun` for CLI entry points
- Simple, minimal implementations preferred

### Architecture Patterns
- **CLI-first**: Core functionality exposed through a command-line interface (`src/cli.ts`)
- **Plugin structure**: Follows Claude Code plugin conventions with `.claude-plugin/`, `skills/`, `hooks/`, and `commands/` directories
- **Build artifact**: CLI compiles to a single binary at `plugins/docs-manager/skills/docs/cli`
- **Development vs Production**: Dev uses `bun run src/cli.ts`, production uses the compiled binary

### Testing Strategy
- Type checking via `bun run typecheck` (tsc --noEmit)
- Manual testing through plugin install/uninstall workflow
- No automated test suite currently configured

### Git Workflow
- Built binary (`plugins/docs-manager/skills/docs/cli`) is git-ignored
- Standard feature branch workflow

## Domain Context
- **Claude Code Plugins**: Extension system for Claude Code that allows adding commands, skills, and hooks
- **Skills**: Model-invoked capabilities defined by SKILL.md files that Claude can use during conversations
- **Hooks**: Event handlers that run shell commands in response to Claude Code events
- **Commands**: Slash commands (/*.md files) that users can invoke directly

## Important Constraints
- Must maintain compatibility with Claude Code plugin manifest format
- CLI must compile to standalone binary for distribution
- Plugin development requires reinstall cycle to test changes

## External Dependencies
- **Bun**: Required runtime for development and building
- **Claude Code**: Target platform for plugin installation and execution
