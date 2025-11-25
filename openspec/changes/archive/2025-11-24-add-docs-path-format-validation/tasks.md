## 1. Validation Infrastructure
- [x] 1.1 Add `projectRoot?: string` to `ValidateOptions` in `src/validation/types.ts`
- [x] 1.2 Update `src/commands/validate.ts` to pass `projectRoot: process.cwd()` in context options

## 2. Link Format Rule
- [x] 2.1 Create `src/validation/rules/link-format.ts` with format validation logic
- [x] 2.2 Register `linkFormatRule` in `src/validation/rules/index.ts`
- [x] 2.3 Export `linkFormatRule` from `src/validation/index.ts`

## 3. Update Relative Paths Rule
- [x] 3.1 Modify `src/validation/rules/relative-paths.ts` to resolve `.docs/` prefixed paths from project root

## 4. Template Updates
- [x] 4.1 Update `plugins/docs-manager/templates/architecture/index.md` example links to use `.docs/` format

## 5. Verification
- [x] 5.1 Run `bun run typecheck`
- [x] 5.2 Run `bun test`
- [x] 5.3 Run `openspec validate add-docs-path-format-validation --strict`
