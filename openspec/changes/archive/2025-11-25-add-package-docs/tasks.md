## 1. Template Creation

- [x] 1.1 Create `plugins/docs-manager/templates/packages/` directory
- [x] 1.2 Create `index.md` with package documentation overview and structure guidance (simple vs complex)
- [x] 1.3 Create simple package template example (`<package>.md` single file)
- [x] 1.4 Create complex package template example (`<package>/index.md` + nested reference files)

## 2. Template Content

- [x] 2.1 Write reference section template with placeholders for:
  - Core concepts
  - Key APIs
  - Configuration
  - Common gotchas
- [x] 2.2 Write project usage section template with placeholders for:
  - Selection rationale
  - Project configuration
  - Usage patterns
  - Integration points
- [x] 2.3 Create example nested subfolder structure for complex packages

## 3. CLI Changes

- [x] 3.1 Update line limit from 50 to 500 in validate command
- [x] 3.2 Implement subfolder index generation in validate command
- [x] 3.3 Ensure generated indexes link to child files and subfolders
- [x] 3.4 Update category index to include both simple files and package folders

## 4. Validation

- [x] 4.1 Verify templates follow existing template conventions
- [x] 4.2 Run build to confirm no regressions
- [x] 4.3 Test plugin reinstall workflow
- [x] 4.4 Test nested package structure with validate command
