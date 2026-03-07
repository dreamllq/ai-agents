# Critical Issues Found During Refactor

## Issue 1: Task 1.2 Incomplete - MCP Types Not Extracted (CRITICAL)

**Date**: 2026-03-07
**Severity**: CRITICAL - Blocks Wave 2
**Task**: Task 1.2 - Extract and Rename MCP Types

### Problem Description

Task 1.2 was marked as complete in the plan, but the actual implementation is missing:

**What was supposed to happen**:

- Extract MCPRequest interface from packages/core/src/index.ts
- Extract MCPResponse interface from packages/core/src/index.ts
- Extract MCPError interface and rename to MCPErrorInfo
- Extract mcpPort and mcpHost from AgentConfig
- Export all types from packages/mcp-types/src/index.ts

**What actually happened**:

- `packages/mcp-types/src/index.ts` contains only `export {};`
- No types were actually extracted
- Original types remain in packages/core/src/index.ts:
  - MCPRequest (lines 18-21)
  - MCPResponse (lines 23-26)
  - MCPError (lines 28-31)
- mcpPort/mcpHost still in packages/core/src/config/config.ts (lines 6-7, 31-32)

### Impact

- Wave 2 cannot proceed (depends on these types)
- Dependencies added in Task 1.3 reference empty package
- All subsequent tasks will fail

### Root Cause

Task execution verification failed. The subagent did not perform the actual type extraction work.

### Resolution Required

Task 1.2 must be re-executed to actually extract and export the MCP types.

### Verification Commands

```bash
# Check that types are missing from mcp-types
cat packages/mcp-types/src/index.ts  # Should contain interfaces, not just "export {}"

# Check that types still exist in core
grep "export interface MCPRequest" packages/core/src/index.ts  # Should NOT find anything
grep "export interface MCPErrorInfo" packages/mcp-types/src/index.ts  # Should find it
```

---

## Issue: Missing Task 2.1-4.4 in Plan TODOs

The plan file only has checkboxes for Tasks 0.1, 1.1-1.3, and F1-F4.
Tasks 2.1-2.4, 3.1-3.4, and 4.1-4.4 are mentioned in the Wave descriptions but not in the TODOs section.

Since the plan states 'CRITICAL RULE: NEVER MODIFY THE PLAN FILE', we cannot add these tasks.
