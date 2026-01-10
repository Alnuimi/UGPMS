# Migration: AddDiscussionSystemAndRooms

**Date**: 2026-01-06  
**Migration Name**: `20260106200703_AddDiscussionSystemAndRooms`

## 📋 Overview

This migration adds support for the enhanced discussion system with room management and discussion status tracking.

## 🔄 Changes

### 1. New Table: `Rooms`
Creates a new table for managing discussion rooms/venues.

**Columns**:
- `Id` (Guid, PK)
- `Name` (nvarchar(200), required)
- `Location` (nvarchar(500), nullable)
- `Capacity` (int, required)
- `AvailableFrom` (time, nullable)
- `AvailableTo` (time, nullable)
- `IsActive` (bit, default: true)
- `CreatedAt` (datetime2, required)
- `UpdatedAt` (datetime2, nullable)

**Indexes**:
- `IX_Rooms_IsActive`
- `IX_Rooms_Name`

### 2. Updated Table: `DiscussionCommittees`
Adds new columns to support discussion workflow and room assignment.

**New Columns**:
- `Status` (nvarchar(50), required, default: "Proposed")
- `RoomId` (uniqueidentifier, nullable, FK to Rooms)
- `ProposedBy` (uniqueidentifier, nullable)
- `ApprovedBy` (uniqueidentifier, nullable)
- `ApprovedAt` (datetime2, nullable)
- `CancellationReason` (nvarchar(1000), nullable)
- `ChangedBy` (uniqueidentifier, nullable)
- `ChangedAt` (datetime2, nullable)

**New Indexes**:
- `IX_DiscussionCommittees_RoomId`
- `IX_DiscussionCommittees_ScheduledDate`
- `IX_DiscussionCommittees_Status`

**New Foreign Key**:
- `FK_DiscussionCommittees_Rooms_RoomId` (on delete: SetNull)

## 📊 Data Migration Notes

### Existing Data
- All existing `DiscussionCommittees` records will have `Status = "Proposed"` by default
- Existing records will have `RoomId = NULL` (no room assigned)
- All audit fields (`ProposedBy`, `ApprovedBy`, etc.) will be `NULL` for existing records

### Post-Migration Actions
1. Review existing `DiscussionCommittees` records
2. Update status for approved discussions if needed
3. Assign rooms to existing discussions if applicable

## ✅ Rollback

The `Down()` method will:
1. Drop the foreign key `FK_DiscussionCommittees_Rooms_RoomId`
2. Drop the `Rooms` table
3. Remove all new columns from `DiscussionCommittees`
4. Remove all new indexes

**Warning**: Rolling back will lose all room data and discussion status information.

## 🔍 Verification

After applying the migration, verify:
- [ ] `Rooms` table exists with correct structure
- [ ] `DiscussionCommittees` has all new columns
- [ ] Foreign key relationship works correctly
- [ ] Indexes are created
- [ ] Existing data is preserved

## 📝 SQL Script (Manual Application)

If you need to apply manually:

```sql
-- Add new columns to DiscussionCommittees
ALTER TABLE DiscussionCommittees ADD
    Status NVARCHAR(50) NOT NULL DEFAULT 'Proposed',
    RoomId UNIQUEIDENTIFIER NULL,
    ProposedBy UNIQUEIDENTIFIER NULL,
    ApprovedBy UNIQUEIDENTIFIER NULL,
    ApprovedAt DATETIME2 NULL,
    CancellationReason NVARCHAR(1000) NULL,
    ChangedBy UNIQUEIDENTIFIER NULL,
    ChangedAt DATETIME2 NULL;

-- Create Rooms table
CREATE TABLE Rooms (
    Id UNIQUEIDENTIFIER PRIMARY KEY,
    Name NVARCHAR(200) NOT NULL,
    Location NVARCHAR(500) NULL,
    Capacity INT NOT NULL,
    AvailableFrom TIME NULL,
    AvailableTo TIME NULL,
    IsActive BIT NOT NULL DEFAULT 1,
    CreatedAt DATETIME2 NOT NULL,
    UpdatedAt DATETIME2 NULL
);

-- Create indexes
CREATE INDEX IX_Rooms_IsActive ON Rooms(IsActive);
CREATE INDEX IX_Rooms_Name ON Rooms(Name);
CREATE INDEX IX_DiscussionCommittees_RoomId ON DiscussionCommittees(RoomId);
CREATE INDEX IX_DiscussionCommittees_ScheduledDate ON DiscussionCommittees(ScheduledDate);
CREATE INDEX IX_DiscussionCommittees_Status ON DiscussionCommittees(Status);

-- Add foreign key
ALTER TABLE DiscussionCommittees
    ADD CONSTRAINT FK_DiscussionCommittees_Rooms_RoomId
    FOREIGN KEY (RoomId) REFERENCES Rooms(Id)
    ON DELETE SET NULL;
```

---

**Created**: 2026-01-06  
**Author**: System

