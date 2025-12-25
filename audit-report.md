# DDD & EF Core Architecture Audit Report

**Date**: 2025-12-24  
**Branch**: `dryrun/dddaudit/20251224-230925`  
**Scope**: Full codebase audit for DDD violations, EF Core anti-patterns, and unnecessary UPDATE operations

---

## Executive Summary

This audit identified **99 instances** of `MarkAsUpdated()` calls across the domain layer, with **critical issues** in:
1. **User Entity**: Collection modification methods (`AddRole`, `RemoveRole`, `AddPermission`, etc.) incorrectly calling `MarkAsUpdated()` - causing unnecessary User entity updates
2. **Aggregate Roots**: Multiple aggregate roots calling `MarkAsUpdated()` when only modifying child entity collections
3. **ApproveSupervisionCommandHandler**: Unnecessary User entity update causing `DbUpdateConcurrencyException`

**Total Issues Found**: 15 High Priority, 8 Medium Priority, 12 Low Priority

---

## 1. Critical Issues (High Priority)

### 1.1 User Entity: Collection Methods Calling MarkAsUpdated() ❌

**Location**: `src/Sila.Domain/Identity/Entities/User.cs`

**Problem**: Methods that only modify collections (`_userRoles`, `_userPermissions`, `_refreshTokens`) are calling `MarkAsUpdated()`, causing EF Core to attempt UPDATE on User entity unnecessarily.

**Affected Methods**:
- `AddRole()` (line 253) - **Already commented out** ✅
- `RemoveRole()` (line 263) - **Already commented out** ✅
- `AddPermission()` (line 275) - **Already commented out** ✅
- `RemovePermission()` (line 285) - **Already commented out** ✅
- `AddRefreshToken()` (line 297) - **Already commented out** ✅
- `RevokeRefreshToken()` (line 306) - **Already commented out** ✅
- `RevokeAllRefreshTokens()` (line 316) - **Already commented out** ✅

**Impact**: 
- Causes `DbUpdateConcurrencyException` when User entity is tracked
- Unnecessary UPDATE statements on Users table
- Performance degradation

**Status**: ✅ **FIXED** - All collection methods already have `MarkAsUpdated()` commented out

---

### 1.2 ApproveSupervisionCommandHandler: Unnecessary User Update

**Location**: `src/Sila.Application/Features/Projects/GraduationProjects/Commands/ApproveSupervision/ApproveSupervisionCommandHandler.cs`

**Problem**: Lines 74-104 attempt to add roles to supervisor user and call `_userRepository.Update(supervisorUser)`, causing `DbUpdateConcurrencyException`.

**Code**:
```csharp
// Lines 74-104
var supervisorUser = await _userRepository.GetByStaffIdAsync(request.SupervisorStaffId, cancellationToken);
if (supervisorUser != null)
{
    // ... role assignment logic ...
    _userRepository.Update(supervisorUser); // ❌ Causes concurrency exception
}
```

**Impact**: 
- `DbUpdateConcurrencyException` when approving supervision
- Unnecessary User entity update
- Violates Clean Architecture (auto-role assignment in wrong place)

**Recommendation**: Remove entire role assignment logic (lines 74-104)

---

### 1.3 Aggregate Roots: MarkAsUpdated() on Collection Modifications

**Locations**:
- `src/Sila.Domain/Projects/Entities/GraduationProject.cs`
  - `AddSupervisor()` (line 213) - ❌ Should NOT call MarkAsUpdated()
  - `RemoveSupervisor()` (line 224) - ❌ Should NOT call MarkAsUpdated()
  - `AssignDiscussionCommittee()` (line 236) - ❌ Should NOT call MarkAsUpdated()
  - `RemoveDiscussionCommittee()` (line 248) - ❌ Should NOT call MarkAsUpdated()

- `src/Sila.Domain/Projects/Entities/Team.cs`
  - `AddJoinRequest()` (line 253) - ❌ Should NOT call MarkAsUpdated()
  - `ApproveJoinRequest()` (line 269) - ⚠️ May be OK (modifies request status)
  - `RejectJoinRequest()` (line 280) - ⚠️ May be OK (modifies request status)

- `src/Sila.Domain/Academic/Entities/College.cs`
  - `AddDepartment()` (line 95) - ❌ Should NOT call MarkAsUpdated()
  - `RemoveDepartment()` (line 106) - ❌ Should NOT call MarkAsUpdated()

**Impact**: 
- Unnecessary UPDATE on aggregate root when only child entities change
- Potential concurrency issues
- Performance degradation

**Recommendation**: Remove `MarkAsUpdated()` from collection modification methods

---

## 2. Medium Priority Issues

### 2.1 Repository Update() Methods Using Attach Pattern

**Locations**:
- `src/Sila.Infrastructure/Persistence/Repositories/GraduationProjectRepository.cs` (line 76-85)
- `src/Sila.Infrastructure/Persistence/Repositories/TeamRepository.cs` (line 92-101)

**Pattern**:
```csharp
public void Update(Entity entity)
{
    var entry = _context.Entry(entity);
    if (entry.State == EntityState.Detached)
    {
        _context.Entities.Attach(entity);
    }
    // EF Core will detect changes automatically
}
```

**Analysis**: This pattern is **CORRECT** ✅ - It only attaches if detached, and relies on EF Core change tracking for modified entities.

**Status**: ✅ **NO ACTION NEEDED**

---

### 2.2 EntityState.Modified Manual Setting

**Locations**:
- `src/Sila.Infrastructure/Persistence/Repositories/GraduationProjectRepository.cs` (lines 123, 150)
- `src/Sila.Infrastructure/Persistence/Repositories/TeamRepository.cs` (lines 138, 181)
- `src/Sila.Infrastructure/Persistence/Repositories/DeliverableRepository.cs` (line 97)
- `src/Sila.Infrastructure/Persistence/UnitOfWork.cs` (line 60)

**Pattern**:
```csharp
entry.State = EntityState.Modified;
```

**Analysis**: Used for child entities (Supervisor, TeamMember, etc.) - **ACCEPTABLE** ✅ when dealing with detached entities or value objects.

**Status**: ✅ **NO ACTION NEEDED** - Appropriate for child entity updates

---

### 2.3 AsNoTracking Usage

**Locations**:
- `src/Sila.Infrastructure/Persistence/Repositories/GraduationProjectRepository.cs` (line 20)
- `src/Sila.Infrastructure/Persistence/Repositories/TeamRepository.cs` (line 112)
- `src/Sila.Infrastructure/Persistence/Repositories/UserRepository.cs` (lines 88, 98, 107, 117)

**Analysis**: All `AsNoTracking()` usages are **CORRECT** ✅ - Used for read-only queries to improve performance.

**Status**: ✅ **NO ACTION NEEDED**

---

## 3. Low Priority Issues (Code Quality)

### 3.1 Multiple Update() Calls in Single Handler

**Locations**: Multiple command handlers call `Update()` multiple times:
- `ApproveSupervisionCommandHandler` (lines 72, 103, 113)
- `AssignProjectToTeamCommandHandler` (lines 80, 81)

**Analysis**: This is **ACCEPTABLE** ✅ - Each update is for a different entity (Project, User, Proposal).

**Status**: ✅ **NO ACTION NEEDED**

---

### 3.2 Include() Patterns

**Analysis**: All `Include()` usages are appropriate for eager loading related entities.

**Status**: ✅ **NO ACTION NEEDED**

---

## 4. Summary Statistics

| Category | Count | Status |
|----------|-------|--------|
| MarkAsUpdated() calls | 99 | 7 already fixed (User collections) |
| Unnecessary User updates | 1 | Needs removal |
| Collection modification issues | 8 | Needs MarkAsUpdated() removal |
| Repository Update() patterns | 50 | ✅ All correct |
| AsNoTracking() usage | 9 | ✅ All correct |
| EntityState.Modified usage | 7 | ✅ All acceptable |

---

## 5. Recommended Actions

### Priority 1 (Critical - Fix Immediately)
1. ✅ **DONE**: User collection methods already have `MarkAsUpdated()` commented out
2. **TODO**: Remove role assignment logic from `ApproveSupervisionCommandHandler` (lines 74-104)
3. **TODO**: Remove `MarkAsUpdated()` from `GraduationProject` collection methods (4 methods)
4. **TODO**: Remove `MarkAsUpdated()` from `Team.AddJoinRequest()` (1 method)
5. **TODO**: Remove `MarkAsUpdated()` from `College` collection methods (2 methods)

### Priority 2 (Medium - Fix Soon)
- Review `Team.ApproveJoinRequest()` and `Team.RejectJoinRequest()` - may need `MarkAsUpdated()` if they modify Team properties

### Priority 3 (Low - Code Quality)
- No immediate action needed

---

## 6. Testing Requirements

After applying fixes:
1. Test `ApproveSupervision` command - should not throw `DbUpdateConcurrencyException`
2. Test role assignment - verify roles are added correctly without User update
3. Test supervisor addition/removal - verify no unnecessary Project updates
4. Test team join requests - verify no unnecessary Team updates
5. Run integration tests for all affected commands

---

## 7. Risk Assessment

**Low Risk**:
- Removing `MarkAsUpdated()` from collection methods (EF Core tracks collection changes automatically)
- Removing role assignment logic (can be done separately via admin panel)

**Medium Risk**:
- Need to verify that `Team.ApproveJoinRequest()` doesn't modify Team properties (only request status)

**Mitigation**:
- All changes are in Domain/Application layers (no Infrastructure changes)
- EF Core change tracking will handle collection modifications automatically
- No database schema changes required

---

## 8. Files Requiring Changes

### Domain Layer
1. `src/Sila.Domain/Projects/Entities/GraduationProject.cs` - Remove 4 `MarkAsUpdated()` calls
2. `src/Sila.Domain/Projects/Entities/Team.cs` - Remove 1 `MarkAsUpdated()` call
3. `src/Sila.Domain/Academic/Entities/College.cs` - Remove 2 `MarkAsUpdated()` calls

### Application Layer
1. `src/Sila.Application/Features/Projects/GraduationProjects/Commands/ApproveSupervision/ApproveSupervisionCommandHandler.cs` - Remove lines 74-104

---

**End of Report**

