## 1. Frontmatter Enhancement

- [x] 1.1 Extend `parseFrontmatter()` to handle YAML arrays for `keywords` field
- [x] 1.2 Update `DocFile` type to include parsed keywords array

## 2. Validation

- [x] 2.1 Create `keywords.ts` validation rule to validate frontmatter schema
- [x] 2.2 Register keywords rule in validation pipeline
- [x] 2.3 Test validation catches invalid keywords formats

## 3. Session Tracking

- [x] 3.1 Create `src/tracking/` module for session state management
- [x] 3.2 Track injected docs by file path in `.tracking/<session-id>.json`
- [x] 3.3 Add `.tracking/` to `.gitignore` in skill folder
- [x] 3.4 Implement `hasBeenInjected(sessionId, docPath)` check
- [x] 3.5 Implement `markAsInjected(sessionId, docPath)` to record injection

## 4. Match Command

- [x] 4.1 Create `match.ts` command that reads from stdin (hook input)
- [x] 4.2 Implement keyword matching logic (case-insensitive, word boundary)
- [x] 4.3 Filter out already-injected docs using session tracking
- [x] 4.4 Output matched doc content to stdout
- [x] 4.5 Mark matched docs as injected after output
- [x] 4.6 Register match command in CLI entry point

## 5. Hook Integration

- [x] 5.1 Update `plugins/docs-manager/hooks/hooks.json` with `UserPromptSubmit` hook
- [x] 5.2 Hook receives JSON via stdin with `session_id` and `prompt` fields
- [x] 5.3 Hook command: `./skills/docs/cli match`
- [x] 5.4 Test hook fires on prompt submission and injects matched docs
