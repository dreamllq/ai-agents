# Issues - AI Agent Template Project

## Open Issues

### 2026-03-06T06:18:00Z - turbo.json uses deprecated `pipeline` field

- **Severity**: Medium (blocks build commands)
- **Impact**: `pnpm build` fails with error
- **Root Cause**: Turborepo 2.0+ renamed `pipeline` to `tasks`
- **Location**: turbo.json line 4
- **Fix Required**: Rename `pipeline` object key to `tasks`
- **Workaround**: Use `npx tsc --noEmit` for type checking
- **Blocking**: Tasks that require turbo build commands
- **From Task**: Task 6 (Environment Configuration) - discovered during verification
- **Should have been fixed in**: Task 4 (Monorepo Scaffolding)
- **Status**: ✅ RESOLVED (2026-03-06) - File already uses `tasks` field, no changes needed
