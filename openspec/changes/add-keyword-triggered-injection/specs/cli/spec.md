## ADDED Requirements

### Requirement: Keywords Frontmatter Field

Documentation files SHALL support an optional `keywords` field in YAML frontmatter that specifies trigger words for automatic context injection.

#### Scenario: Valid keywords array

- **WHEN** a doc file contains frontmatter with `keywords: [deploy, deployment, release]`
- **THEN** the keywords are parsed as an array of strings
- **AND** the doc is eligible for keyword-triggered injection

#### Scenario: Single keyword

- **WHEN** a doc file contains frontmatter with `keywords: [authentication]`
- **THEN** the single keyword is parsed as an array with one element

#### Scenario: No keywords field

- **WHEN** a doc file has no `keywords` field in frontmatter
- **THEN** the doc is not eligible for keyword-triggered injection
- **AND** validation passes without error

#### Scenario: Empty keywords array

- **WHEN** a doc file contains frontmatter with `keywords: []`
- **THEN** validation fails with an error
- **AND** error message indicates keywords array must not be empty if present

### Requirement: Keywords Validation Rule

The validate command SHALL enforce that the `keywords` frontmatter field, when present, contains a non-empty array of non-empty strings.

#### Scenario: Valid keywords pass validation

- **WHEN** a doc file has `keywords: [api, rest, endpoint]`
- **THEN** the keywords validation rule passes

#### Scenario: Non-array keywords fail

- **WHEN** a doc file has `keywords: authentication` (string instead of array)
- **THEN** the keywords validation rule fails
- **AND** error message indicates keywords must be an array

#### Scenario: Array with empty string fails

- **WHEN** a doc file has `keywords: [auth, ""]`
- **THEN** the keywords validation rule fails
- **AND** error message indicates all keywords must be non-empty strings

#### Scenario: Array with non-string fails

- **WHEN** a doc file has `keywords: [auth, 123]`
- **THEN** the keywords validation rule fails
- **AND** error message indicates all keywords must be strings

### Requirement: Session Tracking

The CLI SHALL track which documentation files have been injected during a session to prevent duplicate injection. Tracking state is stored in `.tracking/<session-id>.json` within the skill folder, where each session has its own file. The `.tracking/` folder is not committed to git.

#### Scenario: First injection tracked

- **WHEN** a doc is matched and output by the `match` command
- **THEN** the doc's path is recorded in `.tracking/<session-id>.json`
- **AND** the doc will not be output again in the same session

#### Scenario: Already-injected doc skipped

- **WHEN** user runs `docs match "deploy"` a second time in the same session
- **AND** the deployment doc was already injected
- **THEN** the doc is not output again
- **AND** the CLI outputs nothing if no new docs match

#### Scenario: Session-specific tracking file

- **WHEN** the CLI runs with a session ID
- **THEN** tracking state is stored in `.tracking/<session-id>.json`
- **AND** different sessions have separate tracking files

#### Scenario: Tracking file created on demand

- **WHEN** the `.tracking/` folder does not exist
- **AND** a doc matches for the first time
- **THEN** the `.tracking/` folder and `<session-id>.json` file are created

#### Scenario: Tracking persists across invocations

- **WHEN** the CLI is invoked multiple times within the same session
- **THEN** the tracking state persists in `.tracking/<session-id>.json`
- **AND** previously injected docs remain marked as injected

#### Scenario: Tracking folder git-ignored

- **WHEN** the plugin is installed
- **THEN** `.tracking/` is listed in `.gitignore` within the skill folder

### Requirement: Match Command

The CLI SHALL provide a `match` command that finds documentation files whose keywords match terms in the provided input text, excluding docs already injected in the current session.

#### Scenario: Keyword match found

- **WHEN** user runs `docs match "How do I deploy to production?"`
- **AND** a doc file has `keywords: [deploy, deployment]`
- **AND** the doc has not been injected this session
- **THEN** the CLI outputs the matched doc's content to stdout
- **AND** marks the doc as injected

#### Scenario: Multiple docs match

- **WHEN** user runs `docs match "deploy the api"`
- **AND** doc A has `keywords: [deploy]` and doc B has `keywords: [api]`
- **AND** neither doc has been injected this session
- **THEN** the CLI outputs both docs' content, separated by markers
- **AND** marks both docs as injected

#### Scenario: No keyword match

- **WHEN** user runs `docs match "How do I configure logging?"`
- **AND** no doc files have keywords matching "configure" or "logging"
- **THEN** the CLI outputs nothing (empty stdout)
- **AND** exits with code 0

#### Scenario: Case-insensitive matching

- **WHEN** user runs `docs match "DEPLOY to Production"`
- **AND** a doc file has `keywords: [deploy]`
- **THEN** the doc matches (case-insensitive)

#### Scenario: Word boundary matching

- **WHEN** user runs `docs match "deployment strategy"`
- **AND** doc A has `keywords: [deploy]` and doc B has `keywords: [deployment]`
- **THEN** only doc B matches (keyword must match full word)

#### Scenario: Already-injected doc filtered

- **WHEN** user runs `docs match "deploy"`
- **AND** a doc file has `keywords: [deploy]`
- **AND** the doc was already injected this session
- **THEN** the CLI does not output the doc again

### Requirement: UserPromptSubmit Hook

The plugin SHALL register a `UserPromptSubmit` hook in `plugins/docs-manager/hooks/hooks.json` that triggers keyword matching when the user submits a prompt to Claude.

#### Scenario: Hook configured in hooks.json

- **WHEN** the plugin is installed
- **THEN** `hooks.json` contains a `UserPromptSubmit` hook entry
- **AND** the hook command invokes the CLI match command
- **AND** the CLI receives JSON via stdin containing `session_id` and `prompt` fields

#### Scenario: Hook triggers on prompt

- **WHEN** user submits a prompt to Claude Code
- **THEN** the `UserPromptSubmit` hook runs the `cli match` command with the prompt text

#### Scenario: Matched content injected

- **WHEN** the match command finds relevant docs
- **THEN** the doc content is output and injected as context for Claude

#### Scenario: No matches

- **WHEN** the match command finds no relevant docs
- **THEN** no content is injected
- **AND** the user's prompt proceeds normally
