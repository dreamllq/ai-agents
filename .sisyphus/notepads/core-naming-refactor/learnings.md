# Learnings - Core Naming Refactor

## Pattern: Always Verify Task Completion

### The Problem

Tasks can be marked as "complete" in the plan but the actual implementation may be missing or incomplete.

### Example

Task 1.2 was marked complete in the plan, but:

- The file was created (`packages/mcp-types/src/index.ts`)
- It contained only `export {};`
- No actual types were extracted from core

### The Solution

**Always read the actual code** after a task claims completion:

1. Use `Read` tool on modified files
2. Verify the changes match the task specification
3. Run verification commands from the task
4. Check for placeholder code (TODO, FIXME, empty exports)

### Verification Checklist

For each "completed" task:

- [ ] Read every file that was supposed to be modified
- [ ] Verify the changes are real, not stubs
- [ ] Check for expected exports/definitions
- [ ] Run any test commands from the task spec
- [ ] Cross-reference against the plan's "What to do" section

## Pattern: Dependency Verification

When adding workspace dependencies:

1. Verify package.json was updated
2. Run `pnpm install`
3. Test that the package can be imported
4. Test that exported values are accessible

## Anti-Pattern: Trusting Task Status

**DON'T**: Trust that a task marked "[x]" in the plan means it's done
**DO**: Read the actual code and verify the implementation

## Anti-Pattern: Superficial Verification

**DON'T**: Just check that files exist
**DO**: Check that files contain the expected content

---
## Task 2.1 Complete - TDD RED Phase

- Successfully replaced all CodegenAgent references with BaseAgent in test file
- Used replaceAll for efficient bulk replacements
- Tests fail as expected with 'Export named createBaseAgent not found'
- Total 51 replacements made in test file

## Task 2.2: Rename CodegenAgent → BaseAgent (TDD GREEN Phase)

### LSP Rename Tool Success
- Used `lsp_rename` tool to safely rename symbols across the workspace
- Renamed 3 symbols: CodegenAgent → BaseAgent, CodegenAgentConfig → BaseAgentConfig, createCodegenAgent → createBaseAgent
- LSP automatically updated all references (2-3 edits per symbol)
- No manual file edits needed for the core renames

### Test-Driven Development Workflow
- Tests from Task 2.1 (RED phase) immediately passed after renames (GREEN phase)
- 22 tests passed with 33 expect() calls
- TDD approach caught all necessary changes upfront

### Generic Language Updates
- Updated DEFAULT_SYSTEM_PROMPT from "AI coding assistant" to "AI assistant"
- Updated JSDoc from "codegen agent" to "base agent"
- Kept capability descriptions intact (still relevant for base agent)

### Bun Installation Required
- Bun was not pre-installed on the system
- Installed via `curl -fsSL https://bun.sh/install | bash`
- Tests run with `~/.bun/bin/bun test` command

### Evidence Collection
- Saved test output to `.sisyphus/evidence/task-2.2-tests-pass.txt`
- Saved grep results to `.sisyphus/evidence/task-2.2-no-codegen-refs.txt`
- No CodegenAgent references remain in src/ directory

### Next Steps
- Do NOT update exports in index.ts yet (Task 3.3)
- Do NOT touch test files (already done in Task 2.1)
- Wave 2 complete - ready for Task 3.2
