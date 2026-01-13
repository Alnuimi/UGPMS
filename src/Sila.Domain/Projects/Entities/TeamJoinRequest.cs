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
    public DateTimeOffset RequestedDate { get; private set; }
    public DateTimeOffset? RespondedDate { get; private set; }
    public string? ResponseMessage { get; private set; }

    // Private constructor for EF Core
    private TeamJoinRequest()
    {
        RequestType = ValueObjects.JoinRequestType.ByLink;
        Status = ValueObjects.RequestStatus.Pending;
    }

    // Private constructor - only accessible through factory methods
    private TeamJoinRequest(Guid teamId, Guid studentId, JoinRequestType requestType)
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
        RequestedDate = DateTimeOffset.UtcNow;
    }

    // Private constructor for EF Core reconstruction
    private TeamJoinRequest(Guid id, Guid teamId, Guid studentId, JoinRequestType requestType, RequestStatus status, DateTimeOffset requestedDate) : base(id)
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

    /// <summary>
    /// Factory method to create a new TeamJoinRequest
    /// </summary>
    public static TeamJoinRequest Create(Guid teamId, Guid studentId, JoinRequestType requestType)
    {
        return new TeamJoinRequest(teamId, studentId, requestType);
    }

    /// <summary>
    /// Factory method for EF Core reconstruction (internal use only)
    /// </summary>
    internal static TeamJoinRequest Reconstruct(Guid id, Guid teamId, Guid studentId, JoinRequestType requestType, RequestStatus status, DateTimeOffset requestedDate)
    {
        return new TeamJoinRequest(id, teamId, studentId, requestType, status, requestedDate);
    }

    public void Approve(string? message = null)
    {
        if (Status != RequestStatus.Pending)
            throw new InvalidOperationException($"Cannot approve a request that is not pending. Current status: {Status.Value}");

        Status = RequestStatus.Approved;
        RespondedDate = DateTimeOffset.UtcNow;
        ResponseMessage = message;
        MarkAsUpdated();
    }

    public void Reject(string? message = null)
    {
        if (Status != RequestStatus.Pending)
            throw new InvalidOperationException($"Cannot reject a request that is not pending. Current status: {Status.Value}");

        Status = RequestStatus.Rejected;
        RespondedDate = DateTimeOffset.UtcNow;
        ResponseMessage = message;
        MarkAsUpdated();
    }
}

