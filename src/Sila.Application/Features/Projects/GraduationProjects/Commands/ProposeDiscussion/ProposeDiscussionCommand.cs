using MediatR;
using Sila.Domain.SharedKernel;

namespace Sila.Application.Features.Projects.GraduationProjects.Commands.ProposeDiscussion;

/// <summary>
/// Command to propose a discussion date for a graduation project
/// </summary>
public class ProposeDiscussionCommand : IRequest<Result<Unit>>
{
    public Guid ProjectId { get; set; }
    public DateTimeOffset DiscussionDate { get; set; }
    public Guid ChairpersonId { get; set; }
    public List<Guid> MemberIds { get; set; } = new();
    public Guid? RoomId { get; set; }
    public Guid? ProposedBy { get; set; }
}

