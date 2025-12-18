using Sila.Domain.Projects.ValueObjects;
using Sila.Domain.SharedKernel;

namespace Sila.Domain.Projects.Entities;

/// <summary>
/// Represents a team join request
/// </summary>
public class TeamJoinRequest : BaseEntity
{
    public Guid TeamId { get; private set; }
    public Guid StudentId { get; private set; }
    public JoinRequestType RequestType { get; private set; }
    public RequestStatus Status { get; private set; }
    public DateTime RequestedDate { get; private set; }
    public DateTime? RespondedDate { get; private set; }
    public string? ResponseMessage { get; private set; }

    private TeamJoinRequest()
    {
        RequestType = ValueObjects.JoinRequestType.ByLink;
        Status = ValueObjects.RequestStatus.Pending;
    } // For EF Core

    public TeamJoinRequest(Guid teamId, Guid studentId, JoinRequestType requestType)
    {
        if (teamId == Guid.Empty)
            throw new ArgumentException("Team ID cannot be empty", nameof(teamId));

        if (studentId == Guid.Empty)
            throw new ArgumentException("Student ID cannot be empty", nameof(studentId));

        if (requestType == null)
            throw new ArgumentNullException(nameof(requestType));

        TeamId = teamId;
        StudentId = studentId;
        RequestType = requestType;
        Status = RequestStatus.Pending;
        RequestedDate = DateTime.UtcNow;
    }

    public TeamJoinRequest(Guid id, Guid teamId, Guid studentId, JoinRequestType requestType, RequestStatus status, DateTime requestedDate) : base(id)
    {
        if (teamId == Guid.Empty)
            throw new ArgumentException("Team ID cannot be empty", nameof(teamId));

        if (studentId == Guid.Empty)
            throw new ArgumentException("Student ID cannot be empty", nameof(studentId));

        TeamId = teamId;
        StudentId = studentId;
        RequestType = requestType;
        Status = status;
        RequestedDate = requestedDate;
    }

    public void Approve(string? message = null)
    {
        if (Status != RequestStatus.Pending)
            throw new InvalidOperationException($"Cannot approve a request that is not pending. Current status: {Status.Value}");

        Status = RequestStatus.Approved;
        RespondedDate = DateTime.UtcNow;
        ResponseMessage = message;
        MarkAsUpdated();
    }

    public void Reject(string? message = null)
    {
        if (Status != RequestStatus.Pending)
            throw new InvalidOperationException($"Cannot reject a request that is not pending. Current status: {Status.Value}");

        Status = RequestStatus.Rejected;
        RespondedDate = DateTime.UtcNow;
        ResponseMessage = message;
        MarkAsUpdated();
    }
}

