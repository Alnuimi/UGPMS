# Proposed Changes - DDD & EF Core Architecture Fixes

**Date**: 2025-12-24  
**Branch**: `dryrun/dddaudit/20251224-230925`  
**Estimated Time**: 2-3 hours

---

## Overview

This document outlines all proposed changes to fix DDD violations and EF Core anti-patterns identified in the audit. All changes are **dry-run only** and will not be applied until explicit approval.

---

## Change Summary

| ID | Priority | Description | Files Affected | Estimated Time |
|----|----------|-------------|----------------|----------------|
| PATCH-001 | **HIGH** | Remove role assignment logic from ApproveSupervisionCommandHandler | 1 file | 15 min |
| PATCH-002 | **HIGH** | Remove MarkAsUpdated() from GraduationProject collection methods | 1 file | 10 min |
| PATCH-003 | **HIGH** | Remove MarkAsUpdated() from Team.AddJoinRequest() | 1 file | 5 min |
| PATCH-004 | **HIGH** | Remove MarkAsUpdated() from College collection methods | 1 file | 5 min |

**Total Estimated Time**: 35 minutes

---

## PATCH-001: Remove Role Assignment Logic from ApproveSupervisionCommandHandler

### Description
Remove the automatic role assignment logic (lines 74-104) that causes `DbUpdateConcurrencyException` when approving supervision.

### Rationale
- Role assignment should be done separately (admin panel or dedicated command)
- Calling `_userRepository.Update(supervisorUser)` after `AddRole()` causes unnecessary User entity update
- Violates Single Responsibility Principle
- Already fixed in `ProposeSupervisorCommandHandler` (same pattern)

### Files Affected
- `src/Sila.Application/Features/Projects/GraduationProjects/Commands/ApproveSupervision/ApproveSupervisionCommandHandler.cs`

### Changes Required

**Remove lines 74-104**:
```csharp
// ❌ REMOVE THIS ENTIRE BLOCK
// التحقق من دور Staff و Supervisor وتعيينهما تلقائياً إذا لم يكونا موجودين
var supervisorUser = await _userRepository.GetByStaffIdAsync(request.SupervisorStaffId, cancellationToken);
if (supervisorUser != null)
{
    // التأكد من وجود دور Staff
    var staffRole = await _roleRepository.GetByNameAsync("Staff", cancellationToken);
    if (staffRole != null)
    {
        var hasStaffRole = supervisorUser.UserRoles.Any(ur => ur.RoleId == staffRole.Id);
        if (!hasStaffRole)
        {
            var staffUserRole = UserRole.Create(supervisorUser.Id, staffRole.Id);
            supervisorUser.AddRole(staffUserRole);
        }
    }

    // التأكد من وجود دور Supervisor
    var supervisorRole = await _roleRepository.GetByNameAsync("Supervisor", cancellationToken);
    if (supervisorRole != null)
    {
        var hasSupervisorRole = supervisorUser.UserRoles.Any(ur => ur.RoleId == supervisorRole.Id);
        if (!hasSupervisorRole)
        {
            // تعيين دور Supervisor تلقائياً
            var supervisorUserRole = UserRole.Create(supervisorUser.Id, supervisorRole.Id);
            supervisorUser.AddRole(supervisorUserRole);
        }
    }

    _userRepository.Update(supervisorUser);
}
```

**Also remove unused dependencies from constructor** (if not used elsewhere):
- `IUserRepository _userRepository` (line 20)
- `IRoleRepository _roleRepository` (line 21)
- Constructor parameters (lines 31-32)

### Impact Analysis

**Before**:
```sql
UPDATE [GraduationProjects] SET [UpdatedAt] = @p0 WHERE [Id] = @p1;
INSERT INTO [Notifications] ...
UPDATE [ProjectProposals] SET [Status] = 'Approved' ...
UPDATE [UserRoles] SET ...  -- ❌ Unnecessary
UPDATE [Users] SET [UpdatedAt] = @p47 ...  -- ❌ Causes concurrency exception
```

**After**:
```sql
UPDATE [GraduationProjects] SET [UpdatedAt] = @p0 WHERE [Id] = @p1;
INSERT INTO [Notifications] ...
UPDATE [ProjectProposals] SET [Status] = 'Approved' ...
-- ✅ No User or UserRole updates
```

### Testing Requirements
1. Test `ApproveSupervision` command - should succeed without `DbUpdateConcurrencyException`
2. Verify supervisor approval works correctly
3. Verify proposal status changes to `Approved`
4. Verify notifications are sent correctly

### Risk Level: **LOW**
- No breaking changes
- Role assignment can be done separately
- Consistent with `ProposeSupervisorCommandHandler` pattern

### Rollback Plan
```bash
git checkout HEAD -- src/Sila.Application/Features/Projects/GraduationProjects/Commands/ApproveSupervision/ApproveSupervisionCommandHandler.cs
```

---

## PATCH-002: Remove MarkAsUpdated() from GraduationProject Collection Methods

### Description
Remove `MarkAsUpdated()` calls from methods that only modify child entity collections (`Supervisors`, `DiscussionCommittees`).

### Rationale
- EF Core automatically tracks collection changes
- Calling `MarkAsUpdated()` causes unnecessary UPDATE on `GraduationProjects` table
- Only aggregate root properties should trigger `MarkAsUpdated()`

### Files Affected
- `src/Sila.Domain/Projects/Entities/GraduationProject.cs`

### Changes Required

**Method 1: `AddSupervisor()` (line 213)**
```csharp
// BEFORE
public void AddSupervisor(Supervisor supervisor)
{
    // ... validation ...
    _supervisors.Add(supervisor);
    MarkAsUpdated(); // ❌ REMOVE
}

// AFTER
public void AddSupervisor(Supervisor supervisor)
{
    // ... validation ...
    _supervisors.Add(supervisor);
    // ✅ EF Core will track collection changes automatically
}
```

**Method 2: `RemoveSupervisor()` (line 224)**
```csharp
// BEFORE
public void RemoveSupervisor(Supervisor supervisor)
{
    // ... validation ...
    _supervisors.Remove(supervisor);
    MarkAsUpdated(); // ❌ REMOVE
}

// AFTER
public void RemoveSupervisor(Supervisor supervisor)
{
    // ... validation ...
    _supervisors.Remove(supervisor);
    // ✅ EF Core will track collection changes automatically
}
```

**Method 3: `AssignDiscussionCommittee()` (line 236)**
```csharp
// BEFORE
public void AssignDiscussionCommittee(DiscussionCommittee committee)
{
    // ... validation ...
    _discussionCommittees.Add(committee);
    MarkAsUpdated(); // ❌ REMOVE
    AddDomainEvent(new CommitteeAssignedEvent(...));
}

// AFTER
public void AssignDiscussionCommittee(DiscussionCommittee committee)
{
    // ... validation ...
    _discussionCommittees.Add(committee);
    // ✅ EF Core will track collection changes automatically
    AddDomainEvent(new CommitteeAssignedEvent(...));
}
```

**Method 4: `RemoveDiscussionCommittee()` (line 248)**
```csharp
// BEFORE
public void RemoveDiscussionCommittee(DiscussionCommittee committee)
{
    // ... validation ...
    _discussionCommittees.Remove(committee);
    MarkAsUpdated(); // ❌ REMOVE
}

// AFTER
public void RemoveDiscussionCommittee(DiscussionCommittee committee)
{
    // ... validation ...
    _discussionCommittees.Remove(committee);
    // ✅ EF Core will track collection changes automatically
}
```

### Impact Analysis

**Before** (when adding supervisor):
```sql
INSERT INTO [Supervisors] ...  -- ✅ Correct
UPDATE [GraduationProjects] SET [UpdatedAt] = @p0 ...  -- ❌ Unnecessary
```

**After**:
```sql
INSERT INTO [Supervisors] ...  -- ✅ Correct
-- ✅ No UPDATE on GraduationProjects
```

### Testing Requirements
1. Test `ProposeSupervisor` command - verify supervisor is added without Project update
2. Test `RejectSupervision` command - verify supervisor is removed without Project update
3. Test `ScheduleDiscussion` command - verify committee is added without Project update
4. Verify domain events are still fired correctly

### Risk Level: **LOW**
- EF Core tracks collection changes automatically
- No functional changes
- Only removes unnecessary UPDATE statements

### Rollback Plan
```bash
git checkout HEAD -- src/Sila.Domain/Projects/Entities/GraduationProject.cs
```

---

## PATCH-003: Remove MarkAsUpdated() from Team.AddJoinRequest()

### Description
Remove `MarkAsUpdated()` call from `Team.AddJoinRequest()` method.

### Rationale
- Only adds to `_joinRequests` collection
- EF Core automatically tracks collection changes
- No Team entity properties are modified

### Files Affected
- `src/Sila.Domain/Projects/Entities/Team.cs`

### Changes Required

**Method: `AddJoinRequest()` (line 253)**
```csharp
// BEFORE
public void AddJoinRequest(TeamJoinRequest request)
{
    // ... validation ...
    _joinRequests.Add(request);
    MarkAsUpdated(); // ❌ REMOVE
    AddDomainEvent(new TeamJoinRequestCreatedEvent(...));
}

// AFTER
public void AddJoinRequest(TeamJoinRequest request)
{
    // ... validation ...
    _joinRequests.Add(request);
    // ✅ EF Core will track collection changes automatically
    AddDomainEvent(new TeamJoinRequestCreatedEvent(...));
}
```

### Impact Analysis

**Before**:
```sql
INSERT INTO [TeamJoinRequests] ...  -- ✅ Correct
UPDATE [Teams] SET [UpdatedAt] = @p0 ...  -- ❌ Unnecessary
```

**After**:
```sql
INSERT INTO [TeamJoinRequests] ...  -- ✅ Correct
-- ✅ No UPDATE on Teams
```

### Testing Requirements
1. Test `InviteMember` command - verify join request is created without Team update
2. Test `RequestToJoinTeam` command - verify join request is created without Team update
3. Verify domain events are still fired correctly

### Risk Level: **LOW**
- EF Core tracks collection changes automatically
- No functional changes

### Rollback Plan
```bash
git checkout HEAD -- src/Sila.Domain/Projects/Entities/Team.cs
```

---

## PATCH-004: Remove MarkAsUpdated() from College Collection Methods

### Description
Remove `MarkAsUpdated()` calls from `College.AddDepartment()` and `College.RemoveDepartment()` methods.

### Rationale
- Only modify `_departments` collection
- EF Core automatically tracks collection changes
- No College entity properties are modified

### Files Affected
- `src/Sila.Domain/Academic/Entities/College.cs`

### Changes Required

**Method 1: `AddDepartment()` (line 95)**
```csharp
// BEFORE
public void AddDepartment(Department department)
{
    // ... validation ...
    _departments.Add(department);
    MarkAsUpdated(); // ❌ REMOVE
}

// AFTER
public void AddDepartment(Department department)
{
    // ... validation ...
    _departments.Add(department);
    // ✅ EF Core will track collection changes automatically
}
```

**Method 2: `RemoveDepartment()` (line 106)**
```csharp
// BEFORE
public void RemoveDepartment(Department department)
{
    // ... validation ...
    _departments.Remove(department);
    MarkAsUpdated(); // ❌ REMOVE
}

// AFTER
public void RemoveDepartment(Department department)
{
    // ... validation ...
    _departments.Remove(department);
    // ✅ EF Core will track collection changes automatically
}
```

### Impact Analysis

**Before**:
```sql
INSERT INTO [Departments] ...  -- ✅ Correct
UPDATE [Colleges] SET [UpdatedAt] = @p0 ...  -- ❌ Unnecessary
```

**After**:
```sql
INSERT INTO [Departments] ...  -- ✅ Correct
-- ✅ No UPDATE on Colleges
```

### Testing Requirements
1. Test department creation - verify department is added without College update
2. Test department removal - verify department is removed without College update
3. Verify college-department relationships work correctly

### Risk Level: **LOW**
- EF Core tracks collection changes automatically
- No functional changes

### Rollback Plan
```bash
git checkout HEAD -- src/Sila.Domain/Academic/Entities/College.cs
```

---

## Implementation Plan

### Phase 1: Critical Fixes (PATCH-001)
1. Apply PATCH-001 to `ApproveSupervisionCommandHandler`
2. Run unit tests for `ApproveSupervision` command
3. Test manually: Approve supervision request
4. Verify SQL logs: No User/UserRole updates

### Phase 2: Domain Layer Fixes (PATCH-002, PATCH-003, PATCH-004)
1. Apply PATCH-002 to `GraduationProject`
2. Apply PATCH-003 to `Team`
3. Apply PATCH-004 to `College`
4. Run all domain tests
5. Run integration tests for affected commands

### Phase 3: Verification
1. Run full test suite
2. Check SQL logs for unnecessary UPDATE statements
3. Verify no `DbUpdateConcurrencyException` errors
4. Performance testing (if applicable)

---

## Testing Checklist

### Unit Tests
- [ ] `ApproveSupervisionCommandHandler` tests
- [ ] `GraduationProject` domain tests
- [ ] `Team` domain tests
- [ ] `College` domain tests

### Integration Tests
- [ ] Approve supervision workflow
- [ ] Propose supervisor workflow
- [ ] Team join request workflow
- [ ] Department management workflow

### Manual Testing
- [ ] Approve supervision via API
- [ ] Add supervisor to project
- [ ] Create team join request
- [ ] Add department to college

### SQL Verification
- [ ] No UPDATE on Users table when adding roles
- [ ] No UPDATE on GraduationProjects when adding supervisors
- [ ] No UPDATE on Teams when adding join requests
- [ ] No UPDATE on Colleges when adding departments

---

## Risk Assessment

### Overall Risk: **LOW**

**Reasons**:
1. All changes are in Domain/Application layers (no Infrastructure changes)
2. EF Core automatically tracks collection changes
3. No database schema changes required
4. Changes are consistent with existing patterns (User entity already fixed)
5. Easy rollback via git

**Potential Issues**:
1. If any code relies on `UpdatedAt` timestamp for collection changes (unlikely)
2. If any audit logs track collection changes via aggregate root `UpdatedAt` (should track child entities separately)

**Mitigation**:
- All changes are backward compatible
- EF Core change tracking handles collection modifications automatically
- No breaking changes to public APIs

---

## Rollback Instructions

If any issues occur, rollback all changes:

```bash
# Rollback all patches
git checkout HEAD -- src/Sila.Application/Features/Projects/GraduationProjects/Commands/ApproveSupervision/ApproveSupervisionCommandHandler.cs
git checkout HEAD -- src/Sila.Domain/Projects/Entities/GraduationProject.cs
git checkout HEAD -- src/Sila.Domain/Projects/Entities/Team.cs
git checkout HEAD -- src/Sila.Domain/Academic/Entities/College.cs

# Or reset entire branch
git reset --hard HEAD
```

---

## Approval Required

**Status**: ⏳ **PENDING APPROVAL**

To approve these changes, respond with:
- `APPROVE ALL PATCHES` - Apply all 4 patches
- `APPROVE PATCH-001 PATCH-002` - Apply specific patches only
- `REVISE <comments>` - Request modifications
- `CANCEL` - Cancel the operation

---

**End of Proposed Changes**

