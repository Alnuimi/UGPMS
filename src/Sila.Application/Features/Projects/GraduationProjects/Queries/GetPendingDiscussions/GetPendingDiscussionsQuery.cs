using MediatR;
using Sila.Application.Features.Projects.GraduationProjects.Dtos;
using Sila.Domain.SharedKernel;

namespace Sila.Application.Features.Projects.GraduationProjects.Queries.GetPendingDiscussions;

/// <summary>
/// Query to get all discussions pending department review
/// </summary>
public class GetPendingDiscussionsQuery : IRequest<Result<List<PendingDiscussionDto>>>
{
    public Guid? DepartmentId { get; set; }
}

public class PendingDiscussionDto
{
    public Guid ProjectId { get; set; }
    public string ProjectTitle { get; set; } = string.Empty;
    public Guid DiscussionId { get; set; }
    public DateTimeOffset ScheduledDate { get; set; }
    public Guid ChairpersonId { get; set; }
    public string? ChairpersonName { get; set; }
    public List<Guid> MemberIds { get; set; } = new();
    public Guid? RoomId { get; set; }
    public string? RoomName { get; set; }
    public Guid? ProposedBy { get; set; }
    public DateTimeOffset? ProposedAt { get; set; }
}

