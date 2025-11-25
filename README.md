# Docs Manager Plugin for Claude Code

A Claude Code plugin for managing and injecting documentation context (architecture, packages, procedures) into Claude Code sessions.

## Installation

```bash
# Add the marketplace
/plugin marketplace add timoconnellaus/cc-docs-plugin

# Install the plugin
/plugin install docs-manager@docs-manager-marketplace
```

## Requirements

- [Bun](https://bun.sh/) must be installed on the system

## Usage

Once installed, use the `/docs` skill to manage documentation in your project:

- Create architecture docs, package guides, and procedures
- Documentation is automatically injected into Claude Code context
- Templates guide you through documenting your codebase

## Development

```bash
# Install dependencies
bun install

# Run CLI in development
bun run dev

# Run tests
bun test

# Type check
bun run typecheck
```

## Project Structure

```
cc-docs-plugin/
├── plugins/docs-manager/        # Plugin configuration
│   ├── skills/docs/             # Docs skill definition
│   │   └── src/                 # CLI source code
│   ├── hooks/                   # Event hooks
│   └── templates/               # Documentation templates
├── tests/                       # Test suite
└── examples/                    # Example projects
```

## License

MIT
