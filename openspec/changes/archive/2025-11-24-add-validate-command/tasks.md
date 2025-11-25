# Implementation Tasks

## 1. Core Types and Infrastructure

- [x] 1.1 Create `src/validation/types.ts` with ValidationRule, DocFile, ValidationResult interfaces
- [x] 1.2 Create `src/utils/frontmatter.ts` with parseFrontmatter and countBodyLines functions
- [x] 1.3 Create `src/utils/markdown.ts` with extractRelativeLinks function
- [x] 1.4 Add test script to `package.json`

## 2. Validation Rules

- [x] 2.1 Create `src/validation/rules/line-count.ts` implementing max 50 lines rule
- [x] 2.2 Create `src/validation/rules/relative-paths.ts` implementing link validation rule
- [x] 2.3 Create `src/validation/rules/index.ts` exporting rule registry
- [x] 2.4 Write unit tests for line-count rule
- [x] 2.5 Write unit tests for relative-paths rule

## 3. Validation Pipeline

- [x] 3.1 Create `src/validation/context.ts` to build ValidationContext from file discovery
- [x] 3.2 Create `src/validation/pipeline.ts` with ValidationPipeline class
- [x] 3.3 Create `src/validation/index.ts` to export pipeline
- [x] 3.4 Write unit tests for validation pipeline

## 4. Index Generation

- [x] 4.1 Create `src/generators/docs-index.ts` to generate docs.md content
- [x] 4.2 Write unit tests for docs-index generator

## 5. Command Integration

- [x] 5.1 Create `src/commands/validate.ts` to orchestrate validation and output
- [x] 5.2 Create `src/commands/index.ts` to export commands
- [x] 5.3 Update `src/cli.ts` to route validate command
- [x] 5.4 Write integration tests for validate command

## 6. Verification

- [x] 6.1 Run `bun test` to verify all tests pass
- [x] 6.2 Test manually with sample docs directory
- [x] 6.3 Run `openspec validate add-validate-command --strict`
