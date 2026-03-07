# Core Package Naming Refactor

## TL;DR

> **Quick Summary**: Refactor packages/core to use domain-agnostic naming conventions. Rename CodegenAgent to BaseAgent, extract MCP types into a dedicated package, resolve naming conflicts, and eliminate duplicate files.
>
> **Deliverables**:
>
> - Renamed CodegenAgent → BaseAgent across all files
> - New package: @ai-agents/mcp-types with minimal protocol types
> - Resolved MCPError naming conflict (interface renamed to MCPErrorInfo)
> - Removed duplicate src/errors.ts file
> - All tests updated and passing
>
> **Estimated Effort**: Medium
> **Parallel Execution**: YES - 4 waves
> **Critical Path**: Wave 0 → Wave 1 → Wave 2 → Wave 3 → Wave 4

---

## Context

### Original Request

User reported that packages/core naming is too business-specific and not generic enough for a shared package.

### Interview Summary

**Key Discussions**:

- **Naming convention**: Domain-agnostic technical naming (e.g., BaseAgent, not CodegenAgent)
- **Refactoring strategy**: Aggressive one-time replacement with TDD approach
- **MCP types**: Create dedicated package instead of keeping in core
- **Agent prefix**: Keep AgentConfig/AgentError as they're generic in AI agent domain

**Research Findings**:

- **CodegenAgent**: Highly business-specific, only used in tests, should be renamed
- **MCP types**: Protocol-specific types should be in dedicated package
- **Duplicate files**: src/errors.ts duplicates src/errors/index.ts
- **Test coverage**: ~821 lines of test code across 3 test files

### Metis Review

**Identified Gaps** (addressed):

- **MCPError naming conflict**: Interface vs class name collision → resolved by renaming interface to MCPErrorInfo
- **mcpPort/mcpHost config**: Server config vs protocol definition → move to mcp-types package
- **Test impact**: 821 lines need updating → TDD approach with incremental verification
- **Backward compatibility**: Need aliasing during transition → will use temporary re-exports

---

## Work Objectives

### Core Objective

Transform packages/core into a truly generic shared package by removing business-specific naming and protocol-specific types.

### Concrete Deliverables

- packages/core/src/agents/base-agent.ts: CodegenAgent renamed to BaseAgent
- packages/mcp-types/: New package with MCP protocol types
- All imports updated across apps/codegen-agent and apps/mcp-server
- All tests passing (bun test)
- Zero runtime breakage

### Definition of Done

- [ ] All CodegenAgent references renamed to BaseAgent
- [ ] All MCP types moved to @ai-agents/mcp-types
- [ ] All tests passing (bun test in packages/core)
- [ ] Type check passing (tsc --noEmit)
- [ ] Build successful (pnpm build)
- [ ] No duplicate files

### Must Have

- BaseAgent, BaseAgentConfig, createBaseAgent exports from packages/core
- @ai-agents/mcp-types package with MCPRequest, MCPResponse, MCPErrorInfo interfaces
- mcpPort/mcpHost moved to mcp-types
- All existing functionality preserved

### Must NOT Have (Guardrails)

- No breaking changes to public API (use aliases during transition)
- No business-specific names (Codegen, CodeAnalysis, etc.) in core exports
- No protocol-specific types (MCP) in core package
- No duplicate error definitions
- No skipped tests

---

## Verification Strategy (MANDATORY)

> **ZERO HUMAN INTERVENTION** — ALL verification is agent-executed. No exceptions.

### Test Decision

- **Infrastructure exists**: YES (bun test)
- **Automated tests**: TDD - Tests updated BEFORE refactoring
- **Framework**: bun test
- **TDD**: Each task follows RED (failing test) → GREEN (minimal impl) → REFACTOR

### QA Policy

Every task MUST include agent-executed QA scenarios (see TODO template below).
Evidence saved to `.sisyphus/evidence/task-{N}-{scenario-slug}.{ext}`.

- **Type Safety**: Use Bash (tsc) — Run type checker, verify no errors
- **Tests**: Use Bash (bun test) — Run test suite, verify all pass
- **Build**: Use Bash (pnpm build) — Build packages, verify success
- **Imports**: Use Bash (grep) — Search for old names, verify none found

---

## Execution Strategy

### Parallel Execution Waves

> Maximize throughput by grouping independent tasks into parallel waves.
> Each wave completes before the next begins.

```
Wave 0 (Decision Clarification - BLOCKING):
└── Task 0.1: User decisions on critical questions [quick]

Wave 1 (Foundation - Create mcp-types package):
├── Task 1.1: Create mcp-types package structure [quick]
├── Task 1.2: Extract and rename MCP types [quick]
├── Task 1.3: Update package dependencies [quick]
└── Task 1.4: Verify package setup [quick]

Wave 2 (TDD - Rename CodegenAgent with tests first):
├── Task 2.1: Update base-agent.test.ts to use BaseAgent [quick]
├── Task 2.2: Rename CodegenAgent → BaseAgent [quick]
├── Task 2.3: Update agent-config.test.ts for mcpPort/mcpHost [quick]
└── Task 2.4: Move mcpPort/mcpHost to mcp-types [quick]

Wave 3 (Update Consumers - apps layer):
├── Task 3.1: Update apps/mcp-server imports [quick]
├── Task 3.2: Update apps/codegen-agent imports [quick]
├── Task 3.3: Add backward compatibility aliases [quick]
└── Task 3.4: Verify all imports resolve [quick]

Wave 4 (Cleanup and Final Verification):
├── Task 4.1: Delete duplicate src/errors.ts [quick]
├── Task 4.2: Run full test suite [quick]
├── Task 4.3: Run type check and build [quick]
└── Task 4.4: Search for legacy references [quick]

Wave FINAL (After ALL tasks - independent review, 4 parallel):
├── Task F1: Plan compliance audit (oracle)
├── Task F2: Code quality review (unspecified-high)
├── Task F3: Real manual QA (unspecified-high)
└── Task F4: Scope fidelity check (deep)

Critical Path: Task 0.1 → Wave 1 → Wave 2 → Wave 3 → Wave 4 → F1-F4
Parallel Speedup: ~60% faster than sequential
Max Concurrent: 4 (Waves 1-3)
```

### Dependency Matrix

- **0.1**: — Blocks 1.1-4.4
- **1.1**: — 1.2, 1.4
- **1.2**: 1.1 — 1.3, 2.4
- **1.3**: 1.2 — 3.1, 3.2
- **1.4**: 1.1 — —
- **2.1**: — 2.2
- **2.2**: 2.1 — 3.2
- **2.3**: — 2.4
- **2.4**: 2.3, 1.2 — 3.1
- **3.1**: 1.3, 2.4 — 3.4
- **3.2**: 1.3, 2.2 — 3.4
- **3.3**: 2.2, 2.4 — 4.1
- **3.4**: 3.1, 3.2 — 4.2
- **4.1**: 3.3 — 4.2
- **4.2**: 3.4, 4.1 — 4.3
- **4.3**: 4.2 — 4.4
- **4.4**: 4.3 — F1-F4

### Agent Dispatch Summary

- **0**: **1** — T0.1 → `quick`
- **1**: **4** — T1.1-T1.4 → `quick`
- **2**: **4** — T2.1-T2.4 → `quick`
- **3**: **4** — T3.1-T3.4 → `quick`
- **4**: **4** — T4.1-T4.4 → `quick`
- **FINAL**: **4** — F1 → `oracle`, F2 → `unspecified-high`, F3 → `unspecified-high`, F4 → `deep`

---

## TODOs

> Implementation + Test = ONE Task. Never separate.
> EVERY task MUST have: Recommended Agent Profile + Parallelization info + QA Scenarios.
> **A task WITHOUT QA Scenarios is INCOMPLETE. No exceptions.**

- [x] 0.1. User Decisions on Critical Questions

  **What to do**:
  - Document user decisions for MCPError naming conflict resolution
  - Document decision for mcpPort/mcpHost configuration placement
  - Document decision for mcp-types package scope
  - Confirm BaseAgent naming choice

  **Must NOT do**:
  - Do NOT proceed without user confirmation
  - Do NOT assume defaults for critical decisions

  **Recommended Agent Profile**:
  - **Category**: `quick`
    - Reason: Simple documentation task, no complex logic
  - **Skills**: []
    - No special skills needed

  **Parallelization**:
  - **Can Run In Parallel**: NO
  - **Parallel Group**: Sequential (blocking all other tasks)
  - **Blocks**: All Wave 1-4 tasks
  - **Blocked By**: None (can start immediately)

  **References**:
  - `.sisyphus/drafts/core-package-refactor.md` - User decisions already recorded

  **Acceptance Criteria**:
  - [ ] All 4 critical decisions documented
  - [ ] Decisions align with Metis recommendations

  **QA Scenarios**:

  ```
  Scenario: Verify decisions are recorded
    Tool: Bash (grep)
    Steps:
      1. grep "MCPError 命名冲突" .sisyphus/drafts/core-package-refactor.md
      2. grep "mcpPort/mcpHost" .sisyphus/drafts/core-package-refactor.md
    Expected Result: Both patterns found in draft file
    Evidence: .sisyphus/evidence/task-0.1-decisions-recorded.txt
  ```

  **Commit**: NO
  - This is a planning/documentation task

---

- [x] 1.1. Create mcp-types Package Structure

  **What to do**:
  - Create `packages/mcp-types/` directory
  - Create `package.json` with name "@ai-agents/mcp-types"
  - Create `tsconfig.json` extending root config
  - Create `src/index.ts` as main entry point
  - Update `pnpm-workspace.yaml` to include new package

  **Must NOT do**:
  - Do NOT add any types yet (that's Task 1.2)
  - Do NOT add dependencies beyond minimum required

  **Recommended Agent Profile**:
  - **Category**: `quick`
    - Reason: Standard package scaffolding, minimal complexity
  - **Skills**: []
    - No special skills needed

  **Parallelization**:
  - **Can Run In Parallel**: NO (Wave 1 start)
  - **Parallel Group**: Wave 1 (with Tasks 1.2, 1.3, 1.4)
  - **Blocks**: Task 1.2
  - **Blocked By**: Task 0.1

  **References**:
  - `packages/core/package.json` - Copy package structure pattern
  - `packages/core/tsconfig.json` - Copy TypeScript config pattern
  - `pnpm-workspace.yaml` - Add new package reference

  **Acceptance Criteria**:
  - [ ] Directory `packages/mcp-types/` exists
  - [ ] `package.json` has correct name and version
  - [ ] `tsconfig.json` compiles successfully
  - [ ] `pnpm-workspace.yaml` updated

  **QA Scenarios**:

  ```
  Scenario: Verify package structure
    Tool: Bash (ls + cat)
    Steps:
      1. ls -la packages/mcp-types/
      2. cat packages/mcp-types/package.json | grep "@ai-agents/mcp-types"
      3. cat pnpm-workspace.yaml | grep "packages/mcp-types"
    Expected Result: All commands succeed, correct names found
    Evidence: .sisyphus/evidence/task-1.1-package-structure.txt

  Scenario: Verify TypeScript config
    Tool: Bash (tsc)
    Steps:
      1. cd packages/mcp-types && tsc --noEmit
    Expected Result: No errors (even with empty src/index.ts)
    Evidence: .sisyphus/evidence/task-1.1-tsc-check.txt
  ```

  **Commit**: YES (groups with Wave 1)
  - Message: `refactor(core): create @ai-agents/mcp-types package structure`
  - Files: packages/mcp-types/\*\*, pnpm-workspace.yaml
  - Pre-commit: `cd packages/mcp-types && tsc --noEmit`

---

- [x] 1.2. Extract and Rename MCP Types

  **What to do**:
  - Extract `MCPRequest` interface from `packages/core/src/index.ts`
  - Extract `MCPResponse` interface from `packages/core/src/index.ts`
  - Extract `MCPError` interface and **rename to `MCPErrorInfo`** to avoid conflict with MCPError class
  - Extract `mcpPort` and `mcpHost` from `AgentConfig` in `packages/core/src/config/config.ts`
  - Add JSDoc comments explaining the types
  - Export all types from `packages/mcp-types/src/index.ts`

  **Must NOT do**:
  - Do NOT remove types from core yet (Task 2.4)
  - Do NOT add any implementation, only type definitions
  - Do NOT forget to rename MCPError interface to MCPErrorInfo

  **Recommended Agent Profile**:
  - **Category**: `quick`
    - Reason: Straightforward type extraction and renaming
  - **Skills**: []
    - No special skills needed

  **Parallelization**:
  - **Can Run In Parallel**: NO
  - **Parallel Group**: Wave 1 (with Tasks 1.1, 1.3, 1.4)
  - **Blocks**: Task 1.3
  - **Blocked By**: Task 1.1

  **References**:
  - `packages/core/src/index.ts:18-31` - Original MCPRequest/MCPResponse/MCPError interfaces
  - `packages/core/src/config/config.ts:1-10` - Original AgentConfig with mcpPort/mcpHost
  - User decision: Rename MCPError interface to MCPErrorInfo

  **Acceptance Criteria**:
  - [ ] `packages/mcp-types/src/index.ts` exists with all 4 types
  - [ ] MCPError interface renamed to MCPErrorInfo
  - [ ] mcpPort and mcpHost moved to new MCPConfig interface
  - [ ] All types have JSDoc comments
  - [ ] Types exported correctly

  **QA Scenarios**:

  ```
  Scenario: Verify MCP types extracted
    Tool: Bash (grep)
    Steps:
      1. grep "export interface MCPRequest" packages/mcp-types/src/index.ts
      2. grep "export interface MCPResponse" packages/mcp-types/src/index.ts
      3. grep "export interface MCPErrorInfo" packages/mcp-types/src/index.ts
      4. grep "mcpPort" packages/mcp-types/src/index.ts
    Expected Result: All 4 patterns found
    Evidence: .sisyphus/evidence/task-1.2-mcp-types-extracted.txt

  Scenario: Verify MCPError renamed correctly
    Tool: Bash (grep)
    Steps:
      1. grep "interface MCPErrorInfo" packages/mcp-types/src/index.ts
      2. grep "interface MCPError " packages/mcp-types/src/index.ts
    Expected Result: First found, second NOT found
    Evidence: .sisyphus/evidence/task-1.2-error-renamed.txt
  ```

  **Commit**: NO (groups with Wave 1)

---

- [x] 1.3. Update Package Dependencies

  **What to do**:
  - Add `@ai-agents/mcp-types` dependency to `apps/mcp-server/package.json`
  - Add `@ai-agents/mcp-types` dependency to `apps/codegen-agent/package.json`
  - Add `@ai-agents/mcp-types` dependency to `packages/core/package.json` (for backward compat)
  - Run `pnpm install` to link packages
  - Verify workspace dependencies resolve

  **Must NOT do**:
  - Do NOT update imports yet (Task 3.1-3.2)
  - Do NOT break existing functionality

  **Recommended Agent Profile**:
  - **Category**: `quick`
    - Reason: Standard dependency management
  - **Skills**: []
    - No special skills needed

  **Parallelization**:
  - **Can Run In Parallel**: NO
  - **Parallel Group**: Wave 1 (with Tasks 1.1, 1.2, 1.4)
  - **Blocks**: Tasks 3.1, 3.2
  - **Blocked By**: Task 1.2

  **References**:
  - `pnpm-workspace.yaml` - Workspace configuration
  - `apps/mcp-server/package.json` - Add dependency here
  - `apps/codegen-agent/package.json` - Add dependency here

  **Acceptance Criteria**:
  - [ ] All 3 package.json files updated
  - [ ] `pnpm install` succeeds
  - [ ] `@ai-agents/mcp-types` resolves in all packages

  **QA Scenarios**:

  ```
  Scenario: Verify dependencies added
    Tool: Bash (grep)
    Steps:
      1. grep "@ai-agents/mcp-types" apps/mcp-server/package.json
      2. grep "@ai-agents/mcp-types" apps/codegen-agent/package.json
      3. grep "@ai-agents/mcp-types" packages/core/package.json
    Expected Result: All 3 files contain the dependency
    Evidence: .sisyphus/evidence/task-1.3-dependencies-added.txt

  Scenario: Verify pnpm install succeeds
    Tool: Bash (pnpm)
    Steps:
      1. pnpm install
      2. cd apps/mcp-server && pnpm list @ai-agents/mcp-types
    Expected Result: Install succeeds, package listed
    Evidence: .sisyphus/evidence/task-1.3-pnpm-install.txt
  ```

  **Commit**: NO (groups with Wave 1)

---

## Final Verification Wave (MANDATORY — after ALL implementation tasks)

> 4 review agents run in PARALLEL. ALL must APPROVE. Rejection → fix → re-run.

- [ ] F1. **Plan Compliance Audit** — `oracle`
      Read the plan end-to-end. For each "Must Have": verify implementation exists (read file, curl endpoint, run command). For each "Must NOT Have": search codebase for forbidden patterns — reject with file:line if found. Check evidence files exist in .sisyphus/evidence/. Compare deliverables against plan.
      Output: `Must Have [N/N] | Must NOT Have [N/N] | Tasks [N/N] | VERDICT: APPROVE/REJECT`

- [ ] F2. **Code Quality Review** — `unspecified-high`
      Run `tsc --noEmit` + linter + `bun test`. Review all changed files for: `as any`/`@ts-ignore`, empty catches, console.log in prod, commented-out code, unused imports. Check AI slop: excessive comments, over-abstraction, generic names (data/result/item/temp).
      Output: `Build [PASS/FAIL] | Lint [PASS/FAIL] | Tests [N pass/N fail] | Files [N clean/N issues] | VERDICT`

- [ ] F3. **Real Manual QA** — `unspecified-high`
      Start from clean state. Execute EVERY QA scenario from EVERY task — follow exact steps, capture evidence. Test cross-task integration (features working together, not isolation). Test edge cases: empty state, invalid input, rapid actions. Save to `.sisyphus/evidence/final-qa/`.
      Output: `Scenarios [N/N pass] | Integration [N/N] | Edge Cases [N tested] | VERDICT`

- [ ] F4. **Scope Fidelity Check** — `deep`
      For each task: read "What to do", read actual diff (git log/diff). Verify 1:1 — everything in spec was built (no missing), nothing beyond spec was built (no creep). Check "Must NOT do" compliance. Detect cross-task contamination: Task N touching Task M's files. Flag unaccounted changes.
      Output: `Tasks [N/N compliant] | Contamination [CLEAN/N issues] | Unaccounted [CLEAN/N files] | VERDICT`

---

## Commit Strategy

- **Wave 1**: `refactor(core): extract MCP types into @ai-agents/mcp-types` — packages/mcp-types/\*\*, pnpm-workspace.yaml
- **Wave 2**: `refactor(core): rename CodegenAgent to BaseAgent` — packages/core/src/agents/base-agent.ts, packages/core/**tests**/base-agent.test.ts
- **Wave 3**: `refactor(apps): update imports for BaseAgent and MCP types` — apps/mcp-server/**, apps/codegen-agent/**
- **Wave 4**: `refactor(core): remove duplicate error definitions` — packages/core/src/errors.ts

---

## Success Criteria

### Verification Commands

```bash
# Type check
cd packages/core && tsc --noEmit  # Expected: No errors

# Run tests
cd packages/core && bun test  # Expected: All tests pass

# Build packages
pnpm build  # Expected: Success

# Search for old names (should find nothing)
grep -r "CodegenAgent" packages/ apps/  # Expected: No matches (except in comments)
grep -r "from.*core.*MCPRequest" apps/  # Expected: No matches (should import from mcp-types)
```

### Final Checklist

- [ ] All "Must Have" present
- [ ] All "Must NOT Have" absent
- [ ] All tests pass
- [ ] No CodegenAgent references remain
- [ ] MCP types in dedicated package
- [ ] Build successful
