# API Layer - Discussion System Documentation

**Date**: 2026-01-06  
**Status**: ✅ **COMPLETED**

---

## 📋 Overview

توثيق شامل لـ API Endpoints الخاصة بنظام مناقشة مشاريع التخرج.

---

## 🎯 Endpoints

### 1. GraduationProjectsController

#### 1.1 Propose Discussion
**POST** `/api/GraduationProjects/{id}/propose-discussion`

**Description**: اقتراح موعد مناقشة لمشروع تخرج

**Authorization**: `Permission:Projects.ProposeDiscussion`

**Request Body**:
```json
{
  "projectId": "guid",
  "discussionDate": "2026-02-15T10:00:00Z",
  "chairpersonId": "guid",
  "memberIds": ["guid1", "guid2", "guid3"],
  "roomId": "guid (optional)",
  "proposedBy": "guid (optional - extracted from JWT if not provided)"
}
```

**Response**: `204 No Content` on success

**Error Responses**:
- `400 Bad Request`: Invalid data or validation errors
- `401 Unauthorized`: Not authenticated
- `403 Forbidden`: Missing permission
- `404 Not Found`: Project, chairperson, members, or room not found

**Example**:
```bash
POST /api/GraduationProjects/123e4567-e89b-12d3-a456-426614174000/propose-discussion
Authorization: Bearer {token}
Content-Type: application/json

{
  "projectId": "123e4567-e89b-12d3-a456-426614174000",
  "discussionDate": "2026-02-15T10:00:00Z",
  "chairpersonId": "223e4567-e89b-12d3-a456-426614174001",
  "memberIds": [
    "323e4567-e89b-12d3-a456-426614174002",
    "423e4567-e89b-12d3-a456-426614174003"
  ],
  "roomId": "523e4567-e89b-12d3-a456-426614174004"
}
```

---

#### 1.2 Approve Discussion
**POST** `/api/GraduationProjects/{id}/discussions/{discussionId}/approve`

**Description**: اعتماد موعد مناقشة (لرئيس القسم فقط)

**Authorization**: `Permission:Projects.ApproveDiscussion`

**Request Body**:
```json
{
  "projectId": "guid",
  "discussionId": "guid",
  "approvedBy": "guid (extracted from JWT automatically)"
}
```

**Response**: `204 No Content` on success

**Error Responses**:
- `400 Bad Request`: Invalid data or discussion cannot be approved
- `401 Unauthorized`: Not authenticated or Staff ID not found
- `403 Forbidden`: Missing permission
- `404 Not Found`: Project or discussion not found

**Example**:
```bash
POST /api/GraduationProjects/123e4567-e89b-12d3-a456-426614174000/discussions/623e4567-e89b-12d3-a456-426614174005/approve
Authorization: Bearer {token}
Content-Type: application/json

{
  "projectId": "123e4567-e89b-12d3-a456-426614174000",
  "discussionId": "623e4567-e89b-12d3-a456-426614174005"
}
```

---

#### 1.3 Change Discussion
**PUT** `/api/GraduationProjects/{id}/discussions/{discussionId}`

**Description**: تغيير تفاصيل مناقشة (تاريخ، لجنة، قاعة)

**Authorization**: `Permission:Projects.ChangeDiscussion`

**Request Body**:
```json
{
  "projectId": "guid",
  "discussionId": "guid",
  "newDate": "2026-02-20T10:00:00Z (optional)",
  "newChairpersonId": "guid (optional)",
  "newMemberIds": ["guid1", "guid2"] (optional),
  "newRoomId": "guid (optional)",
  "reason": "string (required if change is within 7 days)",
  "changedBy": "guid (extracted from JWT automatically)"
}
```

**Response**: `204 No Content` on success

**Error Responses**:
- `400 Bad Request`: Invalid data, validation errors, or requires approval
- `401 Unauthorized`: Not authenticated or Staff ID not found
- `403 Forbidden`: Missing permission
- `404 Not Found`: Project, discussion, or related entities not found

**Business Rules**:
- Changes within 7 days require department head approval and a reason
- Changes more than 7 days away can be made without approval

**Example**:
```bash
PUT /api/GraduationProjects/123e4567-e89b-12d3-a456-426614174000/discussions/623e4567-e89b-12d3-a456-426614174005
Authorization: Bearer {token}
Content-Type: application/json

{
  "projectId": "123e4567-e89b-12d3-a456-426614174000",
  "discussionId": "623e4567-e89b-12d3-a456-426614174005",
  "newDate": "2026-02-20T10:00:00Z",
  "newRoomId": "723e4567-e89b-12d3-a456-426614174006",
  "reason": "Room maintenance scheduled"
}
```

---

#### 1.4 Cancel Discussion
**DELETE** `/api/GraduationProjects/{id}/discussions/{discussionId}`

**Description**: إلغاء مناقشة

**Authorization**: `Permission:Projects.CancelDiscussion`

**Request Body**:
```json
{
  "projectId": "guid",
  "discussionId": "guid",
  "reason": "string (required if cancellation is within 14 days)",
  "cancelledBy": "guid (extracted from JWT automatically)"
}
```

**Response**: `204 No Content` on success

**Error Responses**:
- `400 Bad Request`: Invalid data, validation errors, or requires approval
- `401 Unauthorized`: Not authenticated or Staff ID not found
- `403 Forbidden`: Missing permission
- `404 Not Found`: Project or discussion not found

**Business Rules**:
- Cancellations within 14 days require department head approval and a reason
- Cancellations more than 14 days away can be made without approval

**Example**:
```bash
DELETE /api/GraduationProjects/123e4567-e89b-12d3-a456-426614174000/discussions/623e4567-e89b-12d3-a456-426614174005
Authorization: Bearer {token}
Content-Type: application/json

{
  "projectId": "123e4567-e89b-12d3-a456-426614174000",
  "discussionId": "623e4567-e89b-12d3-a456-426614174005",
  "reason": "Committee member unavailable"
}
```

---

#### 1.5 Get Pending Discussions
**GET** `/api/GraduationProjects/discussions/pending?departmentId={guid}`

**Description**: الحصول على جميع المناقشات المعلقة للمراجعة

**Authorization**: `Permission:Projects.ReadPendingDiscussions`

**Query Parameters**:
- `departmentId` (optional): Filter by department ID

**Response**: `200 OK` with list of pending discussions

**Response Body**:
```json
[
  {
    "projectId": "guid",
    "projectTitle": "string",
    "discussionId": "guid",
    "scheduledDate": "2026-02-15T10:00:00Z",
    "chairpersonId": "guid",
    "chairpersonName": "string",
    "memberIds": ["guid1", "guid2"],
    "roomId": "guid",
    "roomName": "string",
    "proposedBy": "guid",
    "proposedAt": "2026-01-06T08:00:00Z"
  }
]
```

**Example**:
```bash
GET /api/GraduationProjects/discussions/pending?departmentId=823e4567-e89b-12d3-a456-426614174007
Authorization: Bearer {token}
```

---

#### 1.6 Check Committee Availability
**POST** `/api/GraduationProjects/discussions/check-availability`

**Description**: التحقق من توفر أعضاء اللجنة في تاريخ معين

**Authorization**: `Permission:Projects.CheckAvailability`

**Request Body**:
```json
{
  "scheduledDate": "2026-02-15T10:00:00Z",
  "staffIds": ["guid1", "guid2", "guid3"]
}
```

**Response**: `200 OK` with availability status

**Response Body**:
```json
{
  "value": true
}
```

**Example**:
```bash
POST /api/GraduationProjects/discussions/check-availability
Authorization: Bearer {token}
Content-Type: application/json

{
  "scheduledDate": "2026-02-15T10:00:00Z",
  "staffIds": [
    "223e4567-e89b-12d3-a456-426614174001",
    "323e4567-e89b-12d3-a456-426614174002"
  ]
}
```

---

### 2. RoomsController

#### 2.1 Get Available Rooms
**GET** `/api/Rooms/available?dateTime={datetime}&minimumCapacity={int}&activeOnly={bool}`

**Description**: الحصول على القاعات المتاحة في تاريخ ووقت معين

**Authorization**: `Permission:Rooms.Read`

**Query Parameters**:
- `dateTime` (optional): Date and time to check availability (ISO 8601 format)
- `minimumCapacity` (optional): Minimum required capacity
- `activeOnly` (optional, default: true): Return only active rooms

**Response**: `200 OK` with list of available rooms

**Response Body**:
```json
[
  {
    "id": "guid",
    "name": "string",
    "location": "string",
    "capacity": 50,
    "availableFrom": "08:00:00",
    "availableTo": "17:00:00",
    "isActive": true
  }
]
```

**Example**:
```bash
GET /api/Rooms/available?dateTime=2026-02-15T10:00:00Z&minimumCapacity=30&activeOnly=true
Authorization: Bearer {token}
```

---

## 🔐 Permissions Required

| Endpoint | Permission |
|----------|-----------|
| Propose Discussion | `Permission:Projects.ProposeDiscussion` |
| Approve Discussion | `Permission:Projects.ApproveDiscussion` |
| Change Discussion | `Permission:Projects.ChangeDiscussion` |
| Cancel Discussion | `Permission:Projects.CancelDiscussion` |
| Get Pending Discussions | `Permission:Projects.ReadPendingDiscussions` |
| Check Committee Availability | `Permission:Projects.CheckAvailability` |
| Get Available Rooms | `Permission:Rooms.Read` |

---

## 📝 Notes

1. **JWT Token Extraction**: 
   - `ProposedBy`, `ApprovedBy`, `ChangedBy`, `CancelledBy` are automatically extracted from JWT token (`StaffId` claim) if not provided
   - This ensures proper audit trail and security

2. **Business Rules**:
   - Changes within 7 days require approval and reason
   - Cancellations within 14 days require approval and reason
   - Room availability is checked automatically when proposing/changing discussions

3. **Error Handling**:
   - All endpoints use the `Result<T>` pattern
   - Errors are returned with appropriate HTTP status codes
   - Error details include error code, message, and user-friendly description

4. **Backward Compatibility**:
   - Old `ScheduleDiscussion` endpoint is marked as `[Obsolete]` but still functional
   - New endpoints follow RESTful conventions

---

## ✅ Implementation Status

- [x] Propose Discussion endpoint
- [x] Approve Discussion endpoint
- [x] Change Discussion endpoint
- [x] Cancel Discussion endpoint
- [x] Get Pending Discussions endpoint
- [x] Check Committee Availability endpoint
- [x] Get Available Rooms endpoint
- [x] Authorization policies
- [x] Error handling
- [x] JWT token extraction

---

**Last Updated**: 2026-01-06

