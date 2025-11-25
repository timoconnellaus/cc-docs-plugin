# Design: Validate Command

## Context

The docs-manager plugin needs to validate user documentation before it can be reliably used for context injection. This requires a flexible validation system that can enforce documentation quality rules.

**Constraints:**
- Must work with Bun runtime
- Must be testable with bun test
- Must support extensible validation rules
- Must generate docs.md index on success

## Goals / Non-Goals

**Goals:**
- Validate doc files against configurable rules
- Provide clear error messages with file/line context
- Generate docs.md index automatically
- Make rules easy to add in the future
- Achieve good test coverage

**Non-Goals:**
- Auto-fix validation issues (future enhancement)
- Config file for rule customization (future enhancement)
- Watch mode for continuous validation (future enhancement)

## Decisions

### Decision 1: Validation Pipeline Pattern

Use a pipeline pattern where rules are independent, composable units.

```typescript
interface ValidationRule {
  name: string;
  validate(file: DocFile, context: ValidationContext): ValidationIssue[];
  validateAll?(context: ValidationContext): ValidationIssue[];
}
```

**Rationale:** This pattern allows rules to be added/removed independently, tested in isolation, and potentially configured via future config file.

**Alternatives considered:**
- Single monolithic validator function - rejected (hard to extend, test)
- Visitor pattern - rejected (over-engineering for this use case)

### Decision 2: Pure Functions for Core Logic

Keep file I/O separate from validation logic. Validation functions receive pre-loaded content.

**Rationale:** Pure functions are easier to unit test without mocking filesystem.

### Decision 3: Exit Codes for CI Integration

- Exit 0: Validation passed, docs.md generated
- Exit 1: Validation failed, no docs.md generated

**Rationale:** Standard convention for CI/CD integration.

### Decision 4: Default Path `.docs/`

Use `.docs/` as default path (hidden directory convention for tool-generated content).

**Rationale:** User preference. Keeps docs out of main project view while remaining accessible.

### Decision 5: Line Count Includes All Lines

Count all lines in body (including empty lines), excluding frontmatter.

**Rationale:** User preference. Simpler to implement and understand.

## Risks / Trade-offs

| Risk | Mitigation |
|------|------------|
| Frontmatter parsing edge cases | Use simple regex-based parsing, test edge cases |
| Performance with many files | Acceptable for typical doc sizes; profile if needed |
| Link resolution complexity | Only validate `.md` file links, ignore anchors |

## Migration Plan

No migration needed - this is a new feature addition.

## Open Questions

None - all questions resolved during planning.
