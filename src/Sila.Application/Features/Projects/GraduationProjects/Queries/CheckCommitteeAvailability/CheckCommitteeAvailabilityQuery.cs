using MediatR;
using Sila.Domain.SharedKernel;

namespace Sila.Application.Features.Projects.GraduationProjects.Queries.CheckCommitteeAvailability;

/// <summary>
/// Query to check if committee members are available at a specific date and time
/// </summary>
public class CheckCommitteeAvailabilityQuery : IRequest<Result<CommitteeAvailabilityResult>>
{
    public DateTimeOffset DiscussionDate { get; set; }
    public Guid ChairpersonId { get; set; }
    public List<Guid> MemberIds { get; set; } = new();
}

public class CommitteeAvailabilityResult
{
    public bool IsAvailable { get; set; }
    public List<Guid> UnavailableMembers { get; set; } = new();
    public string? Message { get; set; }
}

