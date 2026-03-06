# AI Agent Template Project - Code Generation Agent

## TL;DR

> **Quick Summary**: Build a production-ready code generation agent template using LangChain + DeepAgents, exposed via MCP Server for opencode integration. Features 4 core capabilities with TDD approach.
>
> **Deliverables**:
>
> - Monorepo structure with pnpm + Turborepo
> - Code generation agent with file operations, command execution, code analysis, and conversation memory
> - Standalone MCP Server for opencode integration
> - Complete TDD test suite (unit + integration)
> - Configuration and documentation
>
> **Estimated Effort**: Large (multi-day project with full test coverage)
> **Parallel Execution**: YES - 4 waves with 5-7 tasks each
> **Critical Path**: Foundation → File Ops → Command Exec → Code Analysis → Memory → MCP Integration → Final QA

---

## Context

### Original Request

Create a runnable code generation agent that serves as a template for developing other AI coding agents in a multi-agent repository. The agent should integrate with opencode via MCP Server.

### Interview Summary

**Key Discussions**:

- **Framework**: Use BOTH LangChain AND DeepAgents (not either/or). DeepAgents adds planning, filesystem, and subagent capabilities on top of LangChain
- **Project Structure**: Monorepo with pnpm workspaces + Turborepo for future agent scalability
- **Agent Capabilities**: 4 core features - file operations, command execution, code analysis, conversation memory
- **Integration**: Standalone MCP Server exposing agent to opencode
- **Security**: Whitelist mode for commands, workspace boundary validation for files
- **Test Strategy**: TDD with bun test or vitest

**Research Findings**:

- DeepAgents provides `createDeepAgent` API for complex agents with planning and memory
- MCP Server is the standard integration method for opencode
- Three-layer stack: LangChain (primitives) → LangGraph (runtime) → DeepAgents (harness)
- Production examples show hierarchical agent structures with subagents

### Metis Review

**Identified Gaps** (addressed with defaults):

1. **Error Handling Strategy**: Applied fail-fast approach with clear error messages
2. **Memory Architecture**: File-based persistence (`.agent/memory.json` in workspace)
3. **MCP Methods**: Standard MCP protocol (list_tools, call_tool, etc.)
4. **Command Whitelist**: Default safe commands (git, npm, node, bun, tsc)
5. **Testing Strategy**: Unit tests with mocks + integration tests with real API calls
6. **Configuration**: Environment variables for simplicity
7. **Logging**: Structured JSON logging to stderr
8. **Performance**: 30s timeout for command execution
9. **Security Validation**: Path traversal prevention + whitelist enforcement
10. **Edge Cases**: Comprehensive handling in each capability

---

## Work Objectives

### Core Objective

Build a production-ready code generation agent template that demonstrates best practices for:

- LangChain + DeepAgents integration
- MCP Server implementation
- Security-first design (whitelist + workspace isolation)
- TDD methodology
- Multi-agent repository structure

### Concrete Deliverables

- Monorepo setup: `pnpm-workspace.yaml`, `turbo.json`, root `package.json`
- Shared packages: `@ai-agents/core` (types, utilities, shared tools)
- Agent app: `apps/codegen-agent/` with complete implementation
- MCP Server: `apps/mcp-server/` exposing agent capabilities
- Test suite: Unit tests + integration tests for all capabilities
- Configuration: `.env.example`, agent config schema
- Documentation: README with setup and usage instructions

### Definition of Done

- [ ] All 4 capabilities implemented and tested
- [ ] MCP Server starts and responds to opencode
- [ ] All tests pass with ≥80% coverage
- [ ] Security validations in place (path + command whitelist)
- [ ] Can execute: `pnpm install && pnpm build && pnpm test` successfully
- [ ] opencode can connect and use agent (verified via integration test)

### Must Have

- File operations with workspace boundary validation
- Command execution with whitelist security
- Code analysis (search, find definitions)
- Conversation memory with file persistence
- MCP Server with list_tools and call_tool methods
- TDD test suite for each capability
- Multi-provider LLM support (Anthropic, OpenAI)
- Error handling for all failure modes
- Structured logging

### Must NOT Have (Guardrails from Metis)

- Web UI or dashboard
- CLI tooling (beyond MCP server)
- IDE extensions
- Deployment configs (Docker, K8s)
- Authentication/authorization (beyond API key config)
- Database integrations
- Rate limiting or usage tracking
- Streaming responses (unless MCP requires)
- Plugin system
- Custom agent framework (MUST use DeepAgents)
- Features beyond 4 core capabilities

---

## Verification Strategy (MANDATORY)

> **ZERO HUMAN INTERVENTION** — ALL verification is agent-executed. No exceptions.

### Test Decision

- **Infrastructure exists**: NO (will set up as part of plan)
- **Automated tests**: YES (TDD)
- **Framework**: bun test (fast, native TypeScript support)
- **TDD Approach**: Each task follows RED (failing test) → GREEN (minimal impl) → REFACTOR

### Test Structure

```
apps/codegen-agent/
├── src/
│   ├── capabilities/
│   │   ├── file-operations.ts
│   │   ├── command-execution.ts
│   │   ├── code-analysis.ts
│   │   └── memory.ts
│   └── agent.ts
└── __tests__/
    ├── unit/
    │   ├── file-operations.test.ts
    │   ├── command-execution.test.ts
    │   ├── code-analysis.test.ts
    │   └── memory.test.ts
    └── integration/
        ├── mcp-server.test.ts
        └── agent-e2e.test.ts
```

### QA Policy

Every task includes agent-executed QA scenarios (see TODO template).
Evidence saved to `.sisyphus/evidence/task-{N}-{scenario-slug}.{ext}`.

- **Unit Tests**: Mock LLM responses, test logic in isolation
- **Integration Tests**: Real API calls (with test API keys), MCP server communication
- **E2E Tests**: Full agent workflow from MCP call to result
- **Security Tests**: Path traversal attempts, non-whitelisted commands

---

## Execution Strategy

### Parallel Execution Waves

> Maximize throughput by grouping independent tasks into parallel waves.
> Target: 5-8 tasks per wave. Fewer than 3 per wave (except final) = under-splitting.

```
Wave 1 (Foundation - can start immediately):
├── Task 1: Monorepo scaffolding (pnpm + Turborepo setup) [quick]
├── Task 2: TypeScript configuration and build tooling [quick]
├── Task 3: Test infrastructure setup (bun test) [quick]
├── Task 4: Shared types package (@ai-agents/core types) [quick]
├── Task 5: Linting and formatting setup [quick]
└── Task 6: Environment configuration (.env, config schema) [quick]

Wave 2 (Core Infrastructure - after Wave 1):
├── Task 7: LangChain + DeepAgents integration base [deep]
├── Task 8: LLM provider abstraction (multi-provider support) [deep]
├── Task 9: MCP Server skeleton (list_tools, call_tool) [quick]
├── Task 10: Logging infrastructure [quick]
├── Task 11: Error handling framework [quick]
└── Task 12: Agent configuration loader [quick]

Wave 3 (Capabilities - after Wave 2, MAX PARALLEL):
├── Task 13: File operations capability (TDD) [deep]
├── Task 14: Command execution capability (TDD) [deep]
├── Task 15: Code analysis capability (TDD) [deep]
├── Task 16: Conversation memory capability (TDD) [deep]
├── Task 17: Security validations (path + command) [deep]
└── Task 18: Capability integration tests [deep]

Wave 4 (MCP Integration - after Wave 3):
├── Task 19: MCP tool definitions for 4 capabilities [quick]
├── Task 20: MCP request/response handling [unspecified-high]
├── Task 21: MCP error handling and validation [quick]
├── Task 22: MCP integration tests [deep]
└── Task 23: opencode connection verification [unspecified-high]

Wave 5 (Final QA & Documentation - after Wave 4):
├── Task 24: E2E agent workflow tests [deep]
├── Task 25: Security penetration tests [deep]
├── Task 26: Performance and timeout tests [quick]
├── Task 27: README and setup documentation [writing]
└── Task 28: Configuration examples (.env.example) [quick]

Wave FINAL (Independent verification, 4 parallel):
├── Task F1: Plan compliance audit (oracle)
├── Task F2: Code quality review (unspecified-high)
├── Task F3: Real manual QA - opencode integration (unspecified-high)
└── Task F4: Scope fidelity check (deep)

Critical Path: T1 → T7 → T13 → T17 → T19 → T22 → T24 → F1-F4
Parallel Speedup: ~65% faster than sequential
Max Concurrent: 6 (Wave 3)
```

### Dependency Matrix

- **1-6**: — — 7-12, 1
- **7-9**: 1-6 — 13-18, 2
- **13-18**: 7-12 — 19-23, 3
- **19-23**: 13-18 — 24-28, 4
- **24-28**: 19-23 — F1-F4, 5
- **F1-F4**: 24-28 — —, FINAL

> Full matrix: Each wave depends on previous wave completion.

### Agent Dispatch Summary

- **Wave 1**: **6 tasks** — All → `quick` (scaffolding, setup)
- **Wave 2**: **6 tasks** — T7-T8 → `deep`, T9-T12 → `quick`
- **Wave 3**: **6 tasks** — T13-T16 → `deep`, T17 → `deep`, T18 → `deep`
- **Wave 4**: **5 tasks** — T19, T21 → `quick`, T20, T23 → `unspecified-high`, T22 → `deep`
- **Wave 5**: **5 tasks** — T24, T25 → `deep`, T26, T28 → `quick`, T27 → `writing`
- **FINAL**: **4 tasks** — F1 → `oracle`, F2, F3 → `unspecified-high`, F4 → `deep`

---

## TODOs

> Implementation + Test = ONE Task. Never separate.
> EVERY task has: Recommended Agent Profile + Parallelization + QA Scenarios.

- [x] 1. **Monorepo Scaffolding** (pnpm + Turborepo setup)

  **What to do**:
  - Initialize pnpm monorepo with `pnpm init`
  - Create `pnpm-workspace.yaml` defining packages and apps directories
  - Create root `package.json` with workspaces config
  - Install and configure Turborepo (`turbo.json`)
  - Create directory structure: `apps/`, `packages/`, `packages/core/`
  - Add root scripts: `build`, `test`, `dev`, `lint`

  **Must NOT do**:
  - Don't create any agent code yet (just structure)
  - Don't add dependencies beyond turborepo and typescript
  - Don't configure CI/CD

  **Recommended Agent Profile**:
  - **Category**: `quick` (scaffolding and config files)
  - **Skills**: [] (no special skills needed)

  **Parallelization**:
  - **Can Run In Parallel**: YES
  - **Parallel Group**: Wave 1 (with Tasks 2-6)
  - **Blocks**: Tasks 7-12 (all Wave 2 tasks)
  - **Blocked By**: None (can start immediately)

  **References**:
  - **Pattern References**:
    - `https://pnpm.io/workspaces` - pnpm monorepo configuration
    - `https://turbo.build/repo/docs` - Turborepo setup guide
  - **External References**:
    - DeepAgents repo structure: `https://github.com/langchain-ai/deepagentsjs` - monorepo pattern

  **Acceptance Criteria** (TDD):
  - [ ] `pnpm-workspace.yaml` exists and is valid YAML
  - [ ] `turbo.json` exists with build/test pipelines
  - [ ] Directory structure matches specification
  - [ ] `pnpm install` succeeds with no errors
  - [ ] `turbo build` command exists and runs (may fail gracefully on empty)

  **QA Scenarios**:

  Scenario: Verify monorepo structure
  Tool: Bash
  Preconditions: Fresh clone of repository
  Steps: 1. `test -f pnpm-workspace.yaml && echo "OK" || echo "FAIL"` 2. `test -f turbo.json && echo "OK" || echo "FAIL"` 3. `test -d apps && echo "OK" || echo "FAIL"` 4. `test -d packages && echo "OK" || echo "FAIL"` 5. `test -d packages/core && echo "OK" || echo "FAIL"`
  Expected Result: All commands output "OK"
  Evidence: .sisyphus/evidence/task-01-structure.txt

  Scenario: Verify pnpm workspace configuration
  Tool: Bash
  Preconditions: pnpm-workspace.yaml exists
  Steps: 1. `pnpm install --frozen-lockfile=false` 2. `pnpm list --depth 0`
  Expected Result: Install succeeds, list shows workspace packages
  Evidence: .sisyphus/evidence/task-01-pnpm.txt

  **Commit**: YES (Wave 1 group commit)
  - Message: `chore: init monorepo with pnpm and turborepo`
  - Files: pnpm-workspace.yaml, turbo.json, package.json, directories

- [x] 2. **TypeScript Configuration and Build Tooling**

  **What to do**:
  - Create root `tsconfig.json` with strict TypeScript config
  - Create `tsconfig.build.json` for production builds
  - Add TypeScript dependencies: `typescript`, `@types/node`
  - Configure build scripts in root package.json
  - Create base tsconfig for packages to extend

  **Must NOT do**:
  - Don't configure path mappings yet (will be package-specific)
  - Don't add build tools beyond TypeScript compiler

  **Recommended Agent Profile**:
  - **Category**: `quick` (config files)
  - **Skills**: []

  **Parallelization**:
  - **Can Run In Parallel**: YES
  - **Parallel Group**: Wave 1 (with Tasks 1, 3-6)
  - **Blocks**: Tasks 7-12
  - **Blocked By**: None

  **References**:
  - **Pattern References**:
    - LangChain TypeScript tsconfig: strict mode, ES2022 target

  **Acceptance Criteria**:
  - [ ] `tsconfig.json` exists with strict: true, target: ES2022
  - [ ] `tsconfig.build.json` exists with production settings
  - [ ] TypeScript compiles empty test file successfully
  - [ ] `tsc --version` shows TypeScript installed

  **QA Scenarios**:

  Scenario: Verify TypeScript configuration
  Tool: Bash
  Steps: 1. `tsc --version` 2. `echo "const x: number = 'test'" > /tmp/test.ts` 3. `tsc --noEmit /tmp/test.ts 2>&1 | grep -q "error" && echo "OK" || echo "FAIL"`
  Expected Result: TypeScript version shown, type error detected
  Evidence: .sisyphus/evidence/task-02-typescript.txt

  **Commit**: YES (Wave 1 group)

- [x] 3. **Test Infrastructure Setup** (bun test)

  **What to do**:
  - Add `bun` as test runner (faster than jest/vitest)
  - Create test configuration in root package.json
  - Add test utilities: expect, mock functions
  - Create example test file to verify setup
  - Configure coverage reporting

  **Must NOT do**:
  - Don't write actual agent tests yet (just infrastructure)
  - Don't configure CI/CD test automation

  **Recommended Agent Profile**:
  - **Category**: `quick` (setup)
  - **Skills**: []

  **Parallelization**:
  - **Can Run In Parallel**: YES
  - **Parallel Group**: Wave 1
  - **Blocks**: All capability tasks (T13-18)
  - **Blocked By**: None

  **References**:
  - **External References**:
    - `https://bun.sh/docs/cli/test` - bun test documentation

  **Acceptance Criteria**:
  - [ ] `bun test` command exists and runs
  - [ ] Example test passes
  - [ ] Coverage reporting configured
  - [ ] Test utilities available (expect, mock)

  **QA Scenarios**:

  Scenario: Verify test infrastructure
  Tool: Bash
  Steps: 1. `echo 'test("example", () => { expect(1).toBe(1) })' > /tmp/test.example.test.ts` 2. `bun test /tmp/test.example.test.ts`
  Expected Result: Test passes with 1/1 assertions
  Evidence: .sisyphus/evidence/task-03-tests.txt

  **Commit**: YES (Wave 1 group)

- [x] 4. **Shared Types Package** (@ai-agents/core types)

  **What to do**:
  - Create `packages/core/` package structure
  - Define core types: Agent, Tool, Capability, MCPRequest, MCPResponse
  - Define capability-specific types: FileOperation, Command, CodeAnalysis, Memory
  - Define error types: AgentError, SecurityError, ValidationError
  - Create package.json for @ai-agents/core
  - Export all types via index.ts

  **Must NOT do**:
  - Don't implement any functionality (types only)
  - Don't add runtime dependencies

  **Recommended Agent Profile**:
  - **Category**: `quick` (type definitions)
  - **Skills**: []

  **Parallelization**:
  - **Can Run In Parallel**: YES
  - **Parallel Group**: Wave 1
  - **Blocks**: Tasks 7-18 (all capability and infrastructure tasks)
  - **Blocked By**: Task 1 (monorepo structure)

  **References**:
  - **Pattern References**:
    - LangChain types: `https://github.com/langchain-ai/langchainjs/blob/main/langchain/src/schema/index.ts`
    - MCP types: `https://github.com/modelcontextprotocol/typescript-sdk`

  **Acceptance Criteria**:
  - [ ] `packages/core/package.json` exists with name "@ai-agents/core"
  - [ ] All type definitions exported from index.ts
  - [ ] TypeScript compiles types without errors
  - [ ] Types are importable from other packages

  **QA Scenarios**:

  Scenario: Verify types package structure
  Tool: Bash
  Steps: 1. `test -f packages/core/package.json && echo "OK" || echo "FAIL"` 2. `test -f packages/core/src/index.ts && echo "OK" || echo "FAIL"` 3. `cd packages/core && tsc --noEmit`
  Expected Result: All checks pass, TypeScript compiles cleanly
  Evidence: .sisyphus/evidence/task-04-types.txt

  Scenario: Verify type imports work
  Tool: Bash
  Steps: 1. `echo 'import type { Agent, Tool } from "@ai-agents/core"; const a: Agent = {} as any; console.log(a)' > /tmp/test-import.ts` 2. `cd /tmp && bun test-import.ts`
  Expected Result: No import errors
  Evidence: .sisyphus/evidence/task-04-imports.txt

  **Commit**: YES (Wave 1 group)

- [x] 5. **Linting and Formatting Setup**

  **What to do**:
  - Install and configure ESLint with TypeScript support
  - Configure Prettier for code formatting
  - Add lint and format scripts to root package.json
  - Create `.eslintrc.js` with recommended rules
  - Create `.prettierrc` with project formatting preferences
  - Add pre-commit hooks (optional: husky + lint-staged)

  **Must NOT do**:
  - Don't add overly strict linting rules (balance strictness with productivity)
  - Don't configure CI linting yet

  **Recommended Agent Profile**:
  - **Category**: `quick` (config)
  - **Skills**: []

  **Parallelization**:
  - **Can Run In Parallel**: YES
  - **Parallel Group**: Wave 1
  - **Blocks**: None (quality gate, not hard dependency)
  - **Blocked By**: None

  **References**:
  - **External References**:
    - ESLint TypeScript: `https://typescript-eslint.io/`

  **Acceptance Criteria**:
  - [ ] `pnpm lint` command runs ESLint
  - [ ] `pnpm format` command runs Prettier
  - [ ] `.eslintrc.js` exists with TypeScript rules
  - [ ] `.prettierrc` exists
  - [ ] Linting passes on empty project

  **QA Scenarios**:

  Scenario: Verify linting works
  Tool: Bash
  Steps: 1. `pnpm lint 2>&1 | head -20`
  Expected Result: Lint command runs, may show warnings but no errors
  Evidence: .sisyphus/evidence/task-05-lint.txt

  **Commit**: YES (Wave 1 group)

- [x] 6. **Environment Configuration** (.env, config schema)

  **What to do**:
  - Create `.env.example` with all required environment variables
  - Define config schema: ANTHROPIC_API_KEY, OPENAI_API_KEY, WORKSPACE_PATH, etc.
  - Create config loader utility in packages/core
  - Add config validation (fail fast on missing required vars)
  - Document all config options in .env.example comments

  **Must NOT do**:
  - Don't commit actual .env file (security risk)
  - Don't hardcode default API keys

  **Recommended Agent Profile**:
  - **Category**: `quick` (config)
  - **Skills**: []

  **Parallelization**:
  - **Can Run In Parallel**: YES
  - **Parallel Group**: Wave 1
  - **Blocks**: Tasks 7-12 (need config loader)
  - **Blocked By**: None

  **References**:
  - **Pattern References**:
    - DeepAgents config: environment variable based

  **Acceptance Criteria**:
  - [ ] `.env.example` exists with all config options
  - [ ] Config loader validates required variables
  - [ ] Missing required vars cause clear error
  - [ ] Config is typed and accessible

  **QA Scenarios**:

  Scenario: Verify config validation
  Tool: Bash
  Steps: 1. `cp .env.example .env` 2. `node -e "import('./packages/core/dist/config.js').then(m => m.loadConfig())" 2>&1`
  Expected Result: Config loads or shows clear error message
  Evidence: .sisyphus/evidence/task-06-config.txt

  Scenario: Verify missing config fails
  Tool: Bash
  Steps: 1. `rm .env` 2. `node -e "import('./packages/core/dist/config.js').then(m => m.loadConfig())" 2>&1 | grep -i "error"`
  Expected Result: Error message about missing config
  Evidence: .sisyphus/evidence/task-06-config-error.txt

  **Commit**: YES (Wave 1 group)

---

- [ ] 7. **LangChain + DeepAgents Integration Base**

  **What to do**:
  - Install dependencies: `langchain`, `deepagents`, `@langchain/anthropic`, `@langchain/openai`, `@langchain/langgraph`
  - Create base agent factory in `packages/core/agents/base-agent.ts`
  - Implement `createCodegenAgent()` using DeepAgents `createDeepAgent`
  - Configure agent with model, tools, memory, and system prompt
  - Create test to verify agent instantiation

  **Must NOT do**:
  - Don't implement specific capabilities yet (just base structure)
  - Don't hardcode model choice (make it configurable)
  - Don't skip error handling in agent factory

  **Recommended Agent Profile**:
  - **Category**: `deep` (core architecture, needs careful design)
  - **Skills**: []
  - **Reasoning**: Integration of multiple frameworks requires deep understanding

  **Parallelization**:
  - **Can Run In Parallel**: NO (foundation for all capabilities)
  - **Parallel Group**: Wave 2 (with Tasks 8-12, but T7 is sequential foundation)
  - **Blocks**: Tasks 13-18 (all capability implementations)
  - **Blocked By**: Tasks 1-6 (Wave 1 foundation)

  **References**:
  - **Pattern References**:
    - DeepAgents examples: `https://github.com/langchain-ai/deepagentsjs/tree/main/examples`
    - `createDeepAgent` API: `https://docs.langchain.com/oss/javascript/deepagents/quickstart`
  - **API References**:
    - DeepAgents types: `deepagents` package exports

  **Acceptance Criteria** (TDD):
  - [ ] Test: `base-agent.test.ts` created
  - [ ] Test: Agent can be instantiated with config
  - [ ] Test: Agent uses correct model provider
  - [ ] Test: Agent has DeepAgents features (planning, memory)
  - [ ] `bun test` passes for base agent tests

  **QA Scenarios**:

  Scenario: Verify agent instantiation
  Tool: Bash
  Preconditions: Valid API key in environment
  Steps: 1. `bun test packages/core/__tests__/base-agent.test.ts`
  Expected Result: All tests pass, agent creates successfully
  Evidence: .sisyphus/evidence/task-07-agent-create.txt

  Scenario: Verify agent has DeepAgents features
  Tool: Bash
  Steps: 1. `bun test packages/core/__tests__/base-agent.test.ts -t "has planning"` 2. `bun test packages/core/__tests__/base-agent.test.ts -t "has memory"`
  Expected Result: Tests pass confirming DeepAgents integration
  Evidence: .sisyphus/evidence/task-07-deepagents.txt

  **Commit**: YES (Wave 2 group)
  - Message: `feat: add langchain and deepagents integration`
  - Files: packages/core/agents/, package.json (dependencies)

- [ ] 8. **LLM Provider Abstraction** (multi-provider support)

  **What to do**:
  - Create provider abstraction layer in `packages/core/providers/`
  - Implement provider factory: `createProvider(config)`
  - Support Anthropic Claude and OpenAI GPT-4
  - Add provider-specific configurations (model selection, parameters)
  - Create tests with mocked provider responses

  **Must NOT do**:
  - Don't add providers beyond Anthropic and OpenAI (extensibility later)
  - Don't hardcode API keys (use config loader)
  - Don't skip provider validation

  **Recommended Agent Profile**:
  - **Category**: `deep` (abstraction design)
  - **Skills**: []

  **Parallelization**:
  - **Can Run In Parallel**: YES (with Tasks 9-12)
  - **Parallel Group**: Wave 2
  - **Blocks**: Tasks 13-18
  - **Blocked By**: Task 7 (base agent)

  **References**:
  - **API References**:
    - `@langchain/anthropic` - Anthropic integration
    - `@langchain/openai` - OpenAI integration

  **Acceptance Criteria** (TDD):
  - [ ] Test: `providers.test.ts` created
  - [ ] Test: Anthropic provider creates successfully
  - [ ] Test: OpenAI provider creates successfully
  - [ ] Test: Invalid provider config fails gracefully
  - [ ] Provider selection via config works

  **QA Scenarios**:

  Scenario: Verify provider factory
  Tool: Bash
  Steps: 1. `bun test packages/core/__tests__/providers.test.ts`
  Expected Result: All provider tests pass
  Evidence: .sisyphus/evidence/task-08-providers.txt

  Scenario: Verify multi-provider support
  Tool: Bash
  Steps: 1. `ANTHROPIC_API_KEY=test OPENAI_API_KEY=test bun test -t "provider selection"`
  Expected Result: Both providers can be selected
  Evidence: .sisyphus/evidence/task-08-multi.txt

  **Commit**: YES (Wave 2 group)

- [ ] 9. **MCP Server Skeleton** (list_tools, call_tool)

  **What to do**:
  - Create MCP server structure in `apps/mcp-server/`
  - Implement basic MCP protocol: `list_tools` and `call_tool` methods
  - Create tool registry for registering agent capabilities
  - Add request validation and error formatting
  - Create basic test with mock tools

  **Must NOT do**:
  - Don't implement actual agent tools yet (just skeleton)
  - Don't add streaming support (unless MCP requires)
  - Don't skip protocol validation

  **Recommended Agent Profile**:
  - **Category**: `quick` (skeleton setup)
  - **Skills**: []

  **Parallelization**:
  - **Can Run In Parallel**: YES (with Tasks 8, 10-12)
  - **Parallel Group**: Wave 2
  - **Blocks**: Tasks 19-23 (MCP integration)
  - **Blocked By**: Task 7 (base agent)

  **References**:
  - **External References**:
    - MCP specification: `https://github.com/modelcontextprotocol/typescript-sdk`
    - MCP examples: existing MCP servers in TypeScript

  **Acceptance Criteria** (TDD):
  - [ ] Test: `mcp-server.test.ts` created
  - [ ] Test: `list_tools` returns empty array initially
  - [ ] Test: `call_tool` with unregistered tool returns error
  - [ ] Server can start and listen on port
  - [ ] Protocol validation works

  **QA Scenarios**:

  Scenario: Verify MCP server starts
  Tool: Bash
  Steps: 1. `cd apps/mcp-server && pnpm start &` 2. `sleep 2 && curl http://localhost:3000/health` 3. `kill %1`
  Expected Result: Server starts, health check returns 200
  Evidence: .sisyphus/evidence/task-09-mcp-start.txt

  Scenario: Verify MCP protocol
  Tool: Bash
  Steps: 1. `cd apps/mcp-server && pnpm start &` 2. `sleep 2 && curl -X POST http://localhost:3000/mcp/list_tools` 3. `kill %1`
  Expected Result: Returns valid MCP response with tools array
  Evidence: .sisyphus/evidence/task-09-mcp-protocol.txt

  **Commit**: YES (Wave 2 group)

- [ ] 10. **Logging Infrastructure**

  **What to do**:
  - Create structured logger in `packages/core/utils/logger.ts`
  - Support log levels: debug, info, warn, error
  - Output JSON format to stderr (machine-readable)
  - Add request ID tracking for tracing
  - Create log redaction for sensitive data (API keys)

  **Must NOT do**:
  - Don't log to files (just stderr)
  - Don't add complex log aggregation
  - Don't log sensitive data (API keys, file contents)

  **Recommended Agent Profile**:
  - **Category**: `quick` (utility)
  - **Skills**: []

  **Parallelization**:
  - **Can Run In Parallel**: YES
  - **Parallel Group**: Wave 2
  - **Blocks**: None (cross-cutting concern)
  - **Blocked By**: None

  **References**:
  - **Pattern References**:
    - Production logging patterns: JSON structured logs

  **Acceptance Criteria**:
  - [ ] Logger supports all log levels
  - [ ] Output is valid JSON
  - [ ] Request IDs are tracked
  - [ ] Sensitive data is redacted
  - [ ] Tests verify log format

  **QA Scenarios**:

  Scenario: Verify logging format
  Tool: Bash
  Steps: 1. `bun test packages/core/__tests__/logger.test.ts` 2. `grep -q "json" packages/core/__tests__/logger.test.ts && echo "OK" || echo "FAIL"`
  Expected Result: Tests pass, JSON format verified
  Evidence: .sisyphus/evidence/task-10-logging.txt

  **Commit**: YES (Wave 2 group)

- [ ] 11. **Error Handling Framework**

  **What to do**:
  - Define error types: AgentError, SecurityError, ValidationError, MCPError
  - Create error factory for consistent error creation
  - Implement error serialization for MCP responses
  - Add error recovery strategies (retry, fail-fast)
  - Create tests for all error scenarios

  **Must NOT do**:
  - Don't use generic Error class (use custom types)
  - Don't expose internal error details to MCP clients

  **Recommended Agent Profile**:
  - **Category**: `quick` (utility)
  - **Skills**: []

  **Parallelization**:
  - **Can Run In Parallel**: YES
  - **Parallel Group**: Wave 2
  - **Blocks**: All capability tasks
  - **Blocked By**: Task 4 (types)

  **References**:
  - **Pattern References**:
    - LangChain error handling patterns

  **Acceptance Criteria**:
  - [ ] All error types defined
  - [ ] Error factory creates typed errors
  - [ ] Errors serialize to MCP format
  - [ ] Tests cover all error scenarios

  **QA Scenarios**:

  Scenario: Verify error types
  Tool: Bash
  Steps: 1. `bun test packages/core/__tests__/errors.test.ts`
  Expected Result: All error type tests pass
  Evidence: .sisyphus/evidence/task-11-errors.txt

  **Commit**: YES (Wave 2 group)

- [ ] 12. **Agent Configuration Loader**

  **What to do**:
  - Create config loader in `packages/core/config/agent-config.ts`
  - Load agent config from environment and optional config file
  - Validate config schema (model, workspace, security settings)
  - Support config profiles (development, production)
  - Create tests for config loading

  **Must NOT do**:
  - Don't hardcode configuration
  - Don't allow invalid configurations

  **Recommended Agent Profile**:
  - **Category**: `quick` (utility)
  - **Skills**: []

  **Parallelization**:
  - **Can Run In Parallel**: YES
  - **Parallel Group**: Wave 2
  - **Blocks**: Tasks 13-18 (capabilities need config)
  - **Blocked By**: Task 6 (env config)

  **References**:
  - **Pattern References**:
    - Config validation with Zod or similar

  **Acceptance Criteria**:
  - [ ] Config loader validates all settings
  - [ ] Invalid config fails with clear error
  - [ ] Config profiles work
  - [ ] Tests verify config loading

  **QA Scenarios**:

  Scenario: Verify config validation
  Tool: Bash
  Steps: 1. `bun test packages/core/__tests__/agent-config.test.ts`
  Expected Result: All config tests pass
  Evidence: .sisyphus/evidence/task-12-config.txt

  **Commit**: YES (Wave 2 group)

---

- [ ] 13. **File Operations Capability** (TDD)

  **What to do**:
  - **RED**: Write failing tests for file operations in `__tests__/file-operations.test.ts`
    - Test: read file within workspace succeeds
    - Test: read file outside workspace fails (SecurityError)
    - Test: create file in workspace succeeds
    - Test: edit file preserves unchanged content
    - Test: path traversal attack blocked (`../../`)
  - **GREEN**: Implement `FileOperations` class in `src/capabilities/file-operations.ts`
    - Use LangChain `tool()` to create file tools
    - Implement: `read_file`, `create_file`, `edit_file`, `delete_file`
    - Add workspace boundary validation
    - Handle errors gracefully (file not found, permissions)
  - **REFACTOR**: Optimize and clean up implementation

  **Must NOT do**:
  - Don't allow operations outside workspace (security)
  - Don't skip workspace validation
  - Don't ignore file operation errors

  **Recommended Agent Profile**:
  - **Category**: `deep` (core capability with security implications)
  - **Skills**: []
  - **Reasoning**: Security validation requires careful implementation

  **Parallelization**:
  - **Can Run In Parallel**: YES (with Tasks 14-18)
  - **Parallel Group**: Wave 3
  - **Blocks**: Tasks 19-23 (MCP needs capabilities)
  - **Blocked By**: Tasks 7-12 (infrastructure)

  **References**:
  - **Pattern References**:
    - LangChain tools: `https://js.langchain.com/docs/modules/agents/tools/`
    - DeepAgents file operations: `https://github.com/langchain-ai/deepagentsjs`
  - **API References**:
    - `tool()` function from langchain
    - Zod schemas for tool parameters

  **Acceptance Criteria** (TDD):
  - [ ] Test file created with all scenarios
  - [ ] Tests fail initially (RED phase)
  - [ ] Implementation makes all tests pass (GREEN phase)
  - [ ] Code refactored for clarity (REFACTOR phase)
  - [ ] `bun test file-operations.test.ts` passes
  - [ ] Security tests verify workspace boundaries

  **QA Scenarios**:

  Scenario: Verify file operations work (happy path)
  Tool: Bash
  Preconditions: Test workspace directory exists
  Steps: 1. `bun test apps/codegen-agent/__tests__/file-operations.test.ts -t "read file within workspace"` 2. `bun test apps/codegen-agent/__tests__/file-operations.test.ts -t "create file"` 3. `bun test apps/codegen-agent/__tests__/file-operations.test.ts -t "edit file"`
  Expected Result: All happy path tests pass
  Evidence: .sisyphus/evidence/task-13-file-ops.txt

  Scenario: Verify security validation (failure path)
  Tool: Bash
  Steps: 1. `bun test apps/codegen-agent/__tests__/file-operations.test.ts -t "path traversal blocked"` 2. `bun test apps/codegen-agent/__tests__/file-operations.test.ts -t "outside workspace fails"`
  Expected Result: Security tests pass, attacks blocked
  Evidence: .sisyphus/evidence/task-13-file-security.txt

  Scenario: Test actual file operations
  Tool: Bash
  Preconditions: Agent running via MCP
  Steps: 1. `curl -X POST http://localhost:3000/mcp/call_tool -H "Content-Type: application/json" -d '{"tool": "create_file", "params": {"path": "test.txt", "content": "hello"}}'` 2. `curl -X POST http://localhost:3000/mcp/call_tool -H "Content-Type: application/json" -d '{"tool": "read_file", "params": {"path": "test.txt"}}'` 3. `test -f workspace/test.txt && cat workspace/test.txt`
  Expected Result: File created, content read successfully
  Evidence: .sisyphus/evidence/task-13-file-integration.txt

  **Commit**: YES (Wave 3 group)
  - Message: `feat: implement file operations capability`
  - Files: apps/codegen-agent/src/capabilities/file-operations.ts, **tests**/file-operations.test.ts

- [ ] 14. **Command Execution Capability** (TDD)

  **What to do**:
  - **RED**: Write failing tests for command execution
    - Test: whitelisted command executes successfully
    - Test: non-whitelisted command fails with error
    - Test: command with arguments works
    - Test: command failure returns exit code and stderr
    - Test: command timeout works
  - **GREEN**: Implement `CommandExecution` class
    - Create command whitelist: git, npm, node, bun, tsc
    - Use LangChain tool for command execution
    - Implement: `execute_command` tool
    - Add 30s timeout for all commands
    - Return exit code, stdout, stderr
  - **REFACTOR**: Clean up implementation

  **Must NOT do**:
  - Don't allow non-whitelisted commands (security)
  - Don't skip timeout implementation
  - Don't ignore command failures

  **Recommended Agent Profile**:
  - **Category**: `deep` (security-critical capability)
  - **Skills**: []

  **Parallelization**:
  - **Can Run In Parallel**: YES (with Tasks 13, 15-18)
  - **Parallel Group**: Wave 3
  - **Blocks**: Tasks 19-23
  - **Blocked By**: Tasks 7-12

  **References**:
  - **Pattern References**:
    - LangChain shell tool patterns
  - **External References**:
    - Node.js child_process API

  **Acceptance Criteria** (TDD):
  - [ ] Tests created for all scenarios
  - [ ] Whitelist enforcement works
  - [ ] Timeout prevents hanging
  - [ ] Error handling complete
  - [ ] `bun test command-execution.test.ts` passes

  **QA Scenarios**:

  Scenario: Verify command whitelist
  Tool: Bash
  Steps: 1. `bun test apps/codegen-agent/__tests__/command-execution.test.ts -t "whitelisted command"` 2. `bun test apps/codegen-agent/__tests__/command-execution.test.ts -t "non-whitelisted fails"`
  Expected Result: Whitelist enforced correctly
  Evidence: .sisyphus/evidence/task-14-cmd-whitelist.txt

  Scenario: Test actual command execution
  Tool: Bash
  Preconditions: Agent running via MCP
  Steps: 1. `curl -X POST http://localhost:3000/mcp/call_tool -H "Content-Type: application/json" -d '{"tool": "execute_command", "params": {"command": "git", "args": ["status"]}}'` 2. Parse response for exit code 0
  Expected Result: Command executes successfully
  Evidence: .sisyphus/evidence/task-14-cmd-integration.txt

  Scenario: Verify command timeout
  Tool: Bash
  Steps: 1. `bun test apps/codegen-agent/__tests__/command-execution.test.ts -t "timeout"`
  Expected Result: Long-running commands timeout correctly
  Evidence: .sisyphus/evidence/task-14-cmd-timeout.txt

  **Commit**: YES (Wave 3 group)
  - Message: `feat: implement command execution capability`
  - Files: apps/codegen-agent/src/capabilities/command-execution.ts, **tests**/command-execution.test.ts

- [ ] 15. **Code Analysis Capability** (TDD)

  **What to do**:
  - **RED**: Write failing tests for code analysis
    - Test: search finds matching code
    - Test: find definition jumps to location
    - Test: handle no results gracefully
    - Test: large codebase performance
  - **GREEN**: Implement `CodeAnalysis` class
    - Implement: `search_code`, `find_definition`, `list_symbols`
    - Use ripgrep or similar for search
    - Integrate with LSP if available (optional enhancement)
    - Handle edge cases (binary files, large files)
  - **REFACTOR**: Optimize search performance

  **Must NOT do**:
  - Don't search outside workspace
  - Don't include binary files in results
  - Don't skip performance testing

  **Recommended Agent Profile**:
  - **Category**: `deep` (complex capability)
  - **Skills**: []

  **Parallelization**:
  - **Can Run In Parallel**: YES (with Tasks 13-14, 16-18)
  - **Parallel Group**: Wave 3
  - **Blocks**: Tasks 19-23
  - **Blocked By**: Tasks 7-12

  **References**:
  - **Pattern References**:
    - LangChain code analysis tools
  - **External References**:
    - ripgrep, grep APIs

  **Acceptance Criteria** (TDD):
  - [ ] Search functionality works
  - [ ] Definition finding works
  - [ ] Edge cases handled
  - [ ] Performance acceptable
  - [ ] `bun test code-analysis.test.ts` passes

  **QA Scenarios**:

  Scenario: Verify code search
  Tool: Bash
  Preconditions: Agent running, test codebase in workspace
  Steps: 1. `curl -X POST http://localhost:3000/mcp/call_tool -H "Content-Type: application/json" -d '{"tool": "search_code", "params": {"query": "function", "path": "src"}}'` 2. Verify response contains matches
  Expected Result: Search returns code matches
  Evidence: .sisyphus/evidence/task-15-code-search.txt

  Scenario: Verify edge cases
  Tool: Bash
  Steps: 1. `bun test apps/codegen-agent/__tests__/code-analysis.test.ts -t "no results"` 2. `bun test apps/codegen-agent/__tests__/code-analysis.test.ts -t "large codebase"`
  Expected Result: Edge cases handled gracefully
  Evidence: .sisyphus/evidence/task-15-code-edge.txt

  **Commit**: YES (Wave 3 group)
  - Message: `feat: implement code analysis capability`
  - Files: apps/codegen-agent/src/capabilities/code-analysis.ts, **tests**/code-analysis.test.ts

- [ ] 16. **Conversation Memory Capability** (TDD)

  **What to do**:
  - **RED**: Write failing tests for memory
    - Test: agent remembers previous turn
    - Test: context persists across tool calls
    - Test: memory doesn't leak between sessions
    - Test: context window limit handled
  - **GREEN**: Implement `ConversationMemory` class
    - Use file-based persistence: `.agent/memory.json`
    - Implement: `save_memory`, `load_memory`, `clear_memory`
    - Use DeepAgents memory system
    - Handle token limits gracefully
  - **REFACTOR**: Optimize memory storage

  **Must NOT do**:
  - Don't store memory outside workspace
  - Don't leak memory between sessions
  - Don't ignore token limits

  **Recommended Agent Profile**:
  - **Category**: `deep` (stateful capability)
  - **Skills**: []

  **Parallelization**:
  - **Can Run In Parallel**: YES (with Tasks 13-15, 17-18)
  - **Parallel Group**: Wave 3
  - **Blocks**: Tasks 19-23
  - **Blocked By**: Tasks 7-12

  **References**:
  - **Pattern References**:
    - DeepAgents memory: LangGraph Store integration
  - **API References**:
    - DeepAgents memory configuration

  **Acceptance Criteria** (TDD):
  - [ ] Memory persists across calls
  - [ ] Session isolation works
  - [ ] Token limits handled
  - [ ] File-based storage works
  - [ ] `bun test memory.test.ts` passes

  **QA Scenarios**:

  Scenario: Verify memory persistence
  Tool: Bash
  Preconditions: Agent running
  Steps: 1. `curl -X POST http://localhost:3000/mcp/call_tool -d '{"tool": "save_memory", "params": {"key": "test", "value": "data"}}'` 2. `curl -X POST http://localhost:3000/mcp/call_tool -d '{"tool": "load_memory", "params": {"key": "test"}}'` 3. Verify response contains "data"
  Expected Result: Memory persists and loads correctly
  Evidence: .sisyphus/evidence/task-16-memory.txt

  Scenario: Verify session isolation
  Tool: Bash
  Steps: 1. `bun test apps/codegen-agent/__tests__/memory.test.ts -t "session isolation"`
  Expected Result: Memory doesn't leak between sessions
  Evidence: .sisyphus/evidence/task-16-memory-isolation.txt

  **Commit**: YES (Wave 3 group)
  - Message: `feat: implement conversation memory capability`
  - Files: apps/codegen-agent/src/capabilities/memory.ts, **tests**/memory.test.ts

- [ ] 17. **Security Validations** (path + command)

  **What to do**:
  - **RED**: Write failing security tests
    - Test: path traversal blocked (`../../`, absolute paths)
    - Test: symlinks handled safely
    - Test: command injection blocked
    - Test: whitelist bypass attempts fail
  - **GREEN**: Implement security validators
    - Path validator: resolve and check against workspace root
    - Command validator: strict whitelist checking
    - Add security middleware to all tools
  - **REFACTOR**: Centralize security logic

  **Must NOT do**:
  - Don't allow any path outside workspace
  - Don't allow any non-whitelisted command
  - Don't skip security tests

  **Recommended Agent Profile**:
  - **Category**: `deep` (security-critical)
  - **Skills**: []

  **Parallelization**:
  - **Can Run In Parallel**: YES (with Tasks 13-16, 18)
  - **Parallel Group**: Wave 3
  - **Blocks**: Tasks 19-23
  - **Blocked By**: Tasks 13-14 (capabilities to secure)

  **References**:
  - **Pattern References**:
    - OWASP path traversal prevention
    - Command injection prevention

  **Acceptance Criteria** (TDD):
  - [ ] All attack vectors tested and blocked
  - [ ] Security validators reusable
  - [ ] Clear error messages for security violations
  - [ ] `bun test security.test.ts` passes

  **QA Scenarios**:

  Scenario: Verify path traversal blocking
  Tool: Bash
  Steps: 1. `bun test apps/codegen-agent/__tests__/security.test.ts -t "path traversal"` 2. `bun test apps/codegen-agent/__tests__/security.test.ts -t "symlink"`
  Expected Result: All path attacks blocked
  Evidence: .sisyphus/evidence/task-17-path-security.txt

  Scenario: Verify command security
  Tool: Bash
  Steps: 1. `bun test apps/codegen-agent/__tests__/security.test.ts -t "command injection"` 2. `bun test apps/codegen-agent/__tests__/security.test.ts -t "whitelist bypass"`
  Expected Result: All command attacks blocked
  Evidence: .sisyphus/evidence/task-17-cmd-security.txt

  **Commit**: YES (Wave 3 group)
  - Message: `feat: implement security validations`
  - Files: packages/core/security/, apps/codegen-agent/**tests**/security.test.ts

- [ ] 18. **Capability Integration Tests**

  **What to do**:
  - Write integration tests for capabilities working together
    - Test: file operations + command execution (create file, run test)
    - Test: code analysis + file operations (search, edit)
    - Test: memory across multiple tool calls
    - Test: error propagation between capabilities
  - Test real agent workflow scenarios
  - Verify all capabilities accessible via agent

  **Must NOT do**:
  - Don't use mocked LLM (use real API for integration)
  - Don't skip cross-capability tests

  **Recommended Agent Profile**:
  - **Category**: `deep` (integration testing)
  - **Skills**: []

  **Parallelization**:
  - **Can Run In Parallel**: YES (with Tasks 13-17)
  - **Parallel Group**: Wave 3
  - **Blocks**: Tasks 19-23
  - **Blocked By**: Tasks 13-16 (all capabilities)

  **References**:
  - **Pattern References**:
    - Integration testing best practices

  **Acceptance Criteria**:
  - [ ] Cross-capability tests pass
  - [ ] Real workflow scenarios tested
  - [ ] Error handling verified
  - [ ] `bun test integration/` passes

  **QA Scenarios**:

  Scenario: Verify capability integration
  Tool: Bash
  Steps: 1. `bun test apps/codegen-agent/__tests__/integration/agent-e2e.test.ts`
  Expected Result: All integration tests pass
  Evidence: .sisyphus/evidence/task-18-integration.txt

  Scenario: Test real workflow
  Tool: Bash
  Preconditions: Agent running, test workspace
  Steps: 1. Create file via MCP 2. Search for code via MCP 3. Execute command via MCP 4. Verify all steps succeeded
  Expected Result: Complete workflow works end-to-end
  Evidence: .sisyphus/evidence/task-18-workflow.txt

  **Commit**: YES (Wave 3 group)
  - Message: `feat: add capability integration tests`
  - Files: apps/codegen-agent/**tests**/integration/

---

- [ ] 19. **MCP Tool Definitions** for 4 capabilities

  **What to do**:
  - Register all 4 capabilities as MCP tools
    - File operations: `read_file`, `create_file`, `edit_file`, `delete_file`
    - Command execution: `execute_command`
    - Code analysis: `search_code`, `find_definition`
    - Memory: `save_memory`, `load_memory`
  - Define tool schemas with Zod
  - Add tool descriptions for LLM understanding
  - Register tools with MCP server

  **Must NOT do**:
  - Don't implement tool logic (already done in capabilities)
  - Don't skip tool descriptions (LLM needs them)
  - Don't expose internal implementation details

  **Recommended Agent Profile**:
  - **Category**: `quick` (registration task)
  - **Skills**: []

  **Parallelization**:
  - **Can Run In Parallel**: YES (with Tasks 20-23)
  - **Parallel Group**: Wave 4
  - **Blocks**: Tasks 22-23
  - **Blocked By**: Tasks 13-16 (capabilities must exist)

  **References**:
  - **Pattern References**:
    - MCP tool schema format
  - **API References**:
    - Zod schema definitions

  **Acceptance Criteria**:
  - [ ] All tools registered with MCP server
  - [ ] Tool schemas are valid
  - [ ] Descriptions are clear and accurate
  - [ ] `list_tools` returns all 10+ tools

  **QA Scenarios**:

  Scenario: Verify tool registration
  Tool: Bash
  Preconditions: MCP server running
  Steps: 1. `curl -X POST http://localhost:3000/mcp/list_tools | jq '.tools | length'` 2. `curl -X POST http://localhost:3000/mcp/list_tools | jq '.tools[].name'`
  Expected Result: Returns 10+ tools with correct names
  Evidence: .sisyphus/evidence/task-19-tools-list.txt

  Scenario: Verify tool schemas
  Tool: Bash
  Steps: 1. `curl -X POST http://localhost:3000/mcp/list_tools | jq '.tools[] | select(.name == "read_file") | .parameters'` 2. Verify schema has required fields
  Expected Result: Valid JSON schema returned
  Evidence: .sisyphus/evidence/task-19-tools-schema.txt

  **Commit**: YES (Wave 4 group)
  - Message: `feat: register mcp tools for all capabilities`
  - Files: apps/mcp-server/src/tools/

- [ ] 20. **MCP Request/Response Handling**

  **What to do**:
  - Implement `call_tool` handler
  - Route tool calls to appropriate capability
  - Format responses according to MCP spec
  - Handle concurrent requests safely
  - Add request logging and tracing

  **Must NOT do**:
  - Don't block on long-running operations (use async)
  - Don't expose internal errors to client
  - Don't skip request validation

  **Recommended Agent Profile**:
  - **Category**: `unspecified-high` (core integration logic)
  - **Skills**: []

  **Parallelization**:
  - **Can Run In Parallel**: YES (with Tasks 19, 21-23)
  - **Parallel Group**: Wave 4
  - **Blocks**: Tasks 22-23
  - **Blocked By**: Task 19 (tools must be registered)

  **References**:
  - **Pattern References**:
    - MCP protocol specification
  - **API References**:
    - MCP request/response types

  **Acceptance Criteria**:
  - [ ] `call_tool` routes to correct capability
  - [ ] Responses match MCP format
  - [ ] Concurrent requests handled
  - [ ] Errors formatted correctly

  **QA Scenarios**:

  Scenario: Verify tool execution
  Tool: Bash
  Preconditions: MCP server running
  Steps: 1. `curl -X POST http://localhost:3000/mcp/call_tool -H "Content-Type: application/json" -d '{"tool": "read_file", "params": {"path": "README.md"}}' | jq '.result'`
  Expected Result: Returns file content in MCP format
  Evidence: .sisyphus/evidence/task-20-call-tool.txt

  Scenario: Verify error handling
  Tool: Bash
  Steps: 1. `curl -X POST http://localhost:3000/mcp/call_tool -H "Content-Type: application/json" -d '{"tool": "invalid_tool", "params": {}}' | jq '.error'`
  Expected Result: Returns MCP-formatted error
  Evidence: .sisyphus/evidence/task-20-error.txt

  **Commit**: YES (Wave 4 group)
  - Message: `feat: implement mcp request handling`
  - Files: apps/mcp-server/src/handlers/

- [ ] 21. **MCP Error Handling and Validation**

  **What to do**:
  - Validate all incoming requests
  - Convert internal errors to MCP error format
  - Add detailed error messages for debugging
  - Handle protocol violations gracefully
  - Test all error scenarios

  **Must NOT do**:
  - Don't expose stack traces to client
  - Don't crash on invalid input
  - Don't skip validation

  **Recommended Agent Profile**:
  - **Category**: `quick` (error handling)
  - **Skills**: []

  **Parallelization**:
  - **Can Run In Parallel**: YES (with Tasks 19-20, 22-23)
  - **Parallel Group**: Wave 4
  - **Blocks**: Task 22
  - **Blocked By**: Task 20 (request handling)

  **References**:
  - **Pattern References**:
    - MCP error codes and messages

  **Acceptance Criteria**:
  - [ ] All request fields validated
  - [ ] Errors formatted per MCP spec
  - [ ] Invalid requests handled gracefully
  - [ ] Tests cover all error cases

  **QA Scenarios**:

  Scenario: Verify request validation
  Tool: Bash
  Steps: 1. `curl -X POST http://localhost:3000/mcp/call_tool -H "Content-Type: application/json" -d '{}' | jq '.error'` 2. `curl -X POST http://localhost:3000/mcp/call_tool -H "Content-Type: application/json" -d '{"tool": 123}' | jq '.error'`
  Expected Result: Validation errors returned
  Evidence: .sisyphus/evidence/task-21-validation.txt

  **Commit**: YES (Wave 4 group)
  - Message: `feat: add mcp error handling and validation`
  - Files: apps/mcp-server/src/validation/

- [ ] 22. **MCP Integration Tests**

  **What to do**:
  - Write comprehensive MCP integration tests
    - Test: `list_tools` returns all tools
    - Test: `call_tool` executes each capability
    - Test: error responses are correct
    - Test: concurrent requests work
  - Test real opencode connection (if possible)
  - Verify MCP protocol compliance

  **Must NOT do**:
  - Don't use mocks (test real MCP communication)
  - Don't skip protocol compliance tests

  **Recommended Agent Profile**:
  - **Category**: `deep` (integration testing)
  - **Skills**: []

  **Parallelization**:
  - **Can Run In Parallel**: YES (with Tasks 19-21, 23)
  - **Parallel Group**: Wave 4
  - **Blocks**: Tasks 24-28
  - **Blocked By**: Tasks 19-21 (MCP implementation)

  **References**:
  - **Pattern References**:
    - MCP testing strategies

  **Acceptance Criteria**:
  - [ ] All MCP methods tested
  - [ ] Protocol compliance verified
  - [ ] Error scenarios covered
  - [ ] `bun test mcp-server.test.ts` passes

  **QA Scenarios**:

  Scenario: Verify MCP integration
  Tool: Bash
  Steps: 1. `bun test apps/mcp-server/__tests__/mcp-server.test.ts`
  Expected Result: All MCP tests pass
  Evidence: .sisyphus/evidence/task-22-mcp-tests.txt

  Scenario: Test protocol compliance
  Tool: Bash
  Steps: 1. `bun test apps/mcp-server/__tests__/mcp-server.test.ts -t "protocol compliance"`
  Expected Result: Protocol tests pass
  Evidence: .sisyphus/evidence/task-22-protocol.txt

  **Commit**: YES (Wave 4 group)
  - Message: `feat: add mcp integration tests`
  - Files: apps/mcp-server/**tests**/mcp-server.test.ts

- [ ] 23. **opencode Connection Verification**

  **What to do**:
  - Create opencode configuration example
  - Test agent connection from opencode
  - Verify all capabilities work in opencode
  - Document opencode setup steps
  - Capture evidence of working integration

  **Must NOT do**:
  - Don't skip real opencode testing
  - Don't assume it works without verification

  **Recommended Agent Profile**:
  - **Category**: `unspecified-high` (real integration test)
  - **Skills**: []
  - **Reasoning**: Requires opencode environment setup

  **Parallelization**:
  - **Can Run In Parallel**: YES (with Tasks 19-22)
  - **Parallel Group**: Wave 4
  - **Blocks**: Tasks 24-28
  - **Blocked By**: Tasks 19-22 (MCP implementation)

  **References**:
  - **External References**:
    - opencode MCP integration docs

  **Acceptance Criteria**:
  - [ ] opencode configuration documented
  - [ ] Agent connects to opencode successfully
  - [ ] All capabilities work in opencode
  - [ ] Evidence captured

  **QA Scenarios**:

  Scenario: Verify opencode connection
  Tool: Bash
  Preconditions: opencode installed and configured
  Steps: 1. Start opencode with agent configuration 2. Execute test command in opencode 3. Verify agent responds correctly
  Expected Result: Agent works in opencode
  Evidence: .sisyphus/evidence/task-23-opencode.txt

  **Commit**: YES (Wave 4 group)
  - Message: `feat: verify opencode integration`
  - Files: docs/opencode-setup.md, .opencode/config.example.json

---

- [ ] 24. **E2E Agent Workflow Tests**

  **What to do**:
  - Write end-to-end tests for complete workflows
    - Test: Create file → edit file → run test → verify result
    - Test: Search code → refactor → run tests
    - Test: Multi-turn conversation with memory
  - Test real agent behavior with LLM API calls
  - Verify all capabilities work together seamlessly

  **Must NOT do**:
  - Don't mock LLM (use real API for E2E)
  - Don't skip multi-step workflows

  **Recommended Agent Profile**:
  - **Category**: `deep` (E2E testing)
  - **Skills**: []

  **Parallelization**:
  - **Can Run In Parallel**: YES (with Tasks 25-28)
  - **Parallel Group**: Wave 5
  - **Blocks**: F1-F4 (final verification)
  - **Blocked By**: Tasks 19-23 (MCP integration)

  **References**:
  - **Pattern References**:
    - E2E testing best practices

  **Acceptance Criteria**:
  - [ ] Complete workflow tests pass
  - [ ] Multi-turn conversations work
  - [ ] Real LLM API calls succeed
  - [ ] `bun test e2e/` passes

  **QA Scenarios**:

  Scenario: Verify E2E workflow
  Tool: Bash
  Steps: 1. `bun test apps/codegen-agent/__tests__/e2e/agent-workflow.test.ts`
  Expected Result: All E2E tests pass
  Evidence: .sisyphus/evidence/task-24-e2e.txt

  **Commit**: YES (Wave 5 group)
  - Message: `feat: add e2e workflow tests`
  - Files: apps/codegen-agent/**tests**/e2e/

- [ ] 25. **Security Penetration Tests**

  **What to do**:
  - Write security penetration tests
    - Test: All path traversal variants blocked
    - Test: Command injection attempts blocked
    - Test: Symlink attacks blocked
    - Test: Race conditions handled
  - Document security test results
  - Fix any discovered vulnerabilities

  **Must NOT do**:
  - Don't skip any attack vector
  - Don't leave vulnerabilities unfixed

  **Recommended Agent Profile**:
  - **Category**: `deep` (security testing)
  - **Skills**: []

  **Parallelization**:
  - **Can Run In Parallel**: YES (with Tasks 24, 26-28)
  - **Parallel Group**: Wave 5
  - **Blocks**: F1-F4
  - **Blocked By**: Tasks 17, 22 (security and MCP)

  **References**:
  - **Pattern References**:
    - OWASP testing guide
    - Security testing strategies

  **Acceptance Criteria**:
  - [ ] All attack vectors tested
  - [ ] No vulnerabilities found (or all fixed)
  - [ ] Security documentation complete
  - [ ] `bun test security/penetration.test.ts` passes

  **QA Scenarios**:

  Scenario: Verify security tests
  Tool: Bash
  Steps: 1. `bun test apps/codegen-agent/__tests__/security/penetration.test.ts`
  Expected Result: All security tests pass
  Evidence: .sisyphus/evidence/task-25-security.txt

  **Commit**: YES (Wave 5 group)
  - Message: `feat: add security penetration tests`
  - Files: apps/codegen-agent/**tests**/security/

- [ ] 26. **Performance and Timeout Tests**

  **What to do**:
  - Write performance tests
    - Test: Command execution timeout works
    - Test: Large file handling
    - Test: Concurrent request performance
    - Test: Memory usage under load
  - Verify all timeouts are enforced
  - Document performance characteristics

  **Must NOT do**:
  - Don't skip timeout testing
  - Don't ignore performance issues

  **Recommended Agent Profile**:
  - **Category**: `quick` (performance testing)
  - **Skills**: []

  **Parallelization**:
  - **Can Run In Parallel**: YES (with Tasks 24-25, 27-28)
  - **Parallel Group**: Wave 5
  - **Blocks**: F1-F4
  - **Blocked By**: Tasks 14, 22 (command and MCP)

  **References**:
  - **Pattern References**:
    - Performance testing strategies

  **Acceptance Criteria**:
  - [ ] Timeout enforcement verified
  - [ ] Performance acceptable
  - [ ] No memory leaks detected
  - [ ] `bun test performance/` passes

  **QA Scenarios**:

  Scenario: Verify timeout enforcement
  Tool: Bash
  Steps: 1. `bun test apps/codegen-agent/__tests__/performance/timeout.test.ts`
  Expected Result: All timeout tests pass
  Evidence: .sisyphus/evidence/task-26-timeout.txt

  **Commit**: YES (Wave 5 group)
  - Message: `feat: add performance and timeout tests`
  - Files: apps/codegen-agent/**tests**/performance/

- [ ] 27. **README and Setup Documentation**

  **What to do**:
  - Write comprehensive README.md
    - Project overview and purpose
    - Prerequisites (Node.js, pnpm, bun)
    - Installation steps
    - Configuration guide (.env setup)
    - Running the agent
    - Testing instructions
    - Troubleshooting section
  - Create AGENTS.md for agent context (optional)
  - Add architecture diagram (text or ASCII)

  **Must NOT do**:
  - Don't assume user knowledge
  - Don't skip troubleshooting section
  - Don't write excessive documentation (concise and clear)

  **Recommended Agent Profile**:
  - **Category**: `writing` (documentation)
  - **Skills**: []

  **Parallelization**:
  - **Can Run In Parallel**: YES (with Tasks 24-26, 28)
  - **Parallel Group**: Wave 5
  - **Blocks**: F1-F4
  - **Blocked By**: None (can start anytime)

  **References**:
  - **Pattern References**:
    - Good README examples from OSS projects

  **Acceptance Criteria**:
  - [ ] README complete and accurate
  - [ ] Installation steps tested
  - [ ] Configuration guide clear
  - [ ] Troubleshooting covers common issues

  **QA Scenarios**:

  Scenario: Verify README accuracy
  Tool: Bash
  Steps: 1. Follow README installation steps 2. Run example commands from README 3. Verify all steps work
  Expected Result: All README instructions work
  Evidence: .sisyphus/evidence/task-27-readme.txt

  **Commit**: YES (Wave 5 group)
  - Message: `docs: add comprehensive README`
  - Files: README.md, AGENTS.md (optional)

- [ ] 28. **Configuration Examples** (.env.example)

  **What to do**:
  - Create `.env.example` with all config options
    - ANTHROPIC_API_KEY=your-key-here
    - OPENAI_API_KEY=your-key-here
    - WORKSPACE_PATH=./workspace
    - MCP_PORT=3000
    - LOG_LEVEL=info
  - Add comments explaining each option
  - Create example config for different scenarios (dev, prod)
  - Document configuration in README

  **Must NOT do**:
  - Don't commit actual .env file
  - Don't use real API keys in examples

  **Recommended Agent Profile**:
  - **Category**: `quick` (config files)
  - **Skills**: []

  **Parallelization**:
  - **Can Run In Parallel**: YES (with Tasks 24-27)
  - **Parallel Group**: Wave 5
  - **Blocks**: F1-F4
  - **Blocked By**: None

  **References**:
  - **Pattern References**:
    - Environment variable best practices

  **Acceptance Criteria**:
  - [ ] `.env.example` exists and is complete
  - [ ] All options documented
  - [ ] Example configs work
  - [ ] Config validation tested

  **QA Scenarios**:

  Scenario: Verify config examples
  Tool: Bash
  Steps: 1. `test -f .env.example && echo "OK" || echo "FAIL"` 2. `cp .env.example .env` 3. Edit .env with test values 4. `bun test apps/codegen-agent/__tests__/config.test.ts`
  Expected Result: Config examples work correctly
  Evidence: .sisyphus/evidence/task-28-config.txt

  **Commit**: YES (Wave 5 group)
  - Message: `docs: add configuration examples`
  - Files: .env.example, config/examples/

---

## Final Verification Wave (MANDATORY — after ALL implementation tasks)

> 4 review agents run in PARALLEL. ALL must APPROVE. Rejection → fix → re-run.

- [ ] F1. **Plan Compliance Audit** — `oracle`
      Read the plan end-to-end. For each "Must Have": verify implementation exists (read file, curl endpoint, run command). For each "Must NOT Have": search codebase for forbidden patterns — reject with file:line if found. Check evidence files exist in .sisyphus/evidence/. Compare deliverables against plan.
      Output: `Must Have [N/N] | Must NOT Have [N/N] | Tasks [N/N] | VERDICT: APPROVE/REJECT`

- [ ] F2. **Code Quality Review** — `unspecified-high`
      Run `tsc --noEmit` + linter + `bun test`. Review all changed files for: `as any`/`@ts-ignore`, empty catches, console.log in prod, commented-out code, unused imports. Check AI slop: excessive comments, over-abstraction, generic names.
      Output: `Build [PASS/FAIL] | Lint [PASS/FAIL] | Tests [N pass/N fail] | Files [N clean/N issues] | VERDICT`

- [ ] F3. **Real Manual QA** — `unspecified-high` (+ `playwright` skill if UI)
      Start from clean state. Execute EVERY QA scenario from EVERY task — follow exact steps, capture evidence. Test cross-task integration (capabilities working together). Test edge cases: invalid paths, non-whitelisted commands, large files. Save to `.sisyphus/evidence/final-qa/`.
      Output: `Scenarios [N/N pass] | Integration [N/N] | Edge Cases [N tested] | VERDICT`

- [ ] F4. **Scope Fidelity Check** — `deep`
      For each task: read "What to do", read actual diff (git log/diff). Verify 1:1 — everything in spec was built (no missing), nothing beyond spec was built (no creep). Check "Must NOT do" compliance. Detect cross-task contamination. Flag unaccounted changes.
      Output: `Tasks [N/N compliant] | Contamination [CLEAN/N issues] | Unaccounted [CLEAN/N files] | VERDICT`

---

## Commit Strategy

- **Wave 1 (Foundation)**: `chore: init monorepo with pnpm and turborepo` — all Wave 1 files, `pnpm test`
- **Wave 2 (Infrastructure)**: `feat: add langchain and mcp infrastructure` — all Wave 2 files, `pnpm test`
- **Wave 3 (Capabilities)**: `feat: implement 4 core capabilities with security` — all Wave 3 files, `pnpm test`
- **Wave 4 (MCP)**: `feat: complete mcp server integration` — all Wave 4 files, `pnpm test`
- **Wave 5 (Docs)**: `docs: add documentation and examples` — all Wave 5 files, `pnpm test`
- **Each commit**: Must include tests passing

---

## Success Criteria

### Verification Commands

```bash
# Build succeeds
pnpm install && pnpm build
# Expected: exit code 0

# All tests pass
pnpm test
# Expected: All tests pass, coverage ≥80%

# MCP Server starts
cd apps/mcp-server && pnpm start &
# Expected: Server listening on configured port

# MCP Server responds
curl -X POST http://localhost:3000/mcp/list_tools | jq '.tools | length'
# Expected: "4"

# Agent can execute capability
curl -X POST http://localhost:3000/mcp/call_tool \
  -H "Content-Type: application/json" \
  -d '{"tool": "read_file", "params": {"path": "README.md"}}'
# Expected: File content returned

# Security validation
curl -X POST http://localhost:3000/mcp/call_tool \
  -H "Content-Type: application/json" \
  -d '{"tool": "read_file", "params": {"path": "../../../etc/passwd"}}'
# Expected: Error "Path outside workspace"
```

### Final Checklist

- [ ] All "Must Have" present and tested
- [ ] All "Must NOT Have" absent (verified by grep/search)
- [ ] All tests pass with ≥80% coverage
- [ ] MCP Server integrates with opencode (verified)
- [ ] Security validations work (path + command)
- [ ] All 4 capabilities functional
- [ ] Documentation complete and accurate
- [ ] No AI slop patterns detected
