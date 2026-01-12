using MediatR;
using Sila.Domain.SharedKernel;

namespace Sila.Application.Features.Projects.GraduationProjects.Commands.ChangeDiscussion;

/// <summary>
/// Command to change discussion date/committee/room
/// </summary>
public class ChangeDiscussionCommand : IRequest<Result<Unit>>
{
    public Guid ProjectId { get; set; }
    public Guid DiscussionId { get; set; }
    public Guid ChangedBy { get; set; }
    public DateTimeOffset? NewDate { get; set; }
    public Guid? NewChairpersonId { get; set; }
    public List<Guid>? NewMemberIds { get; set; }
    public Guid? NewRoomId { get; set; }
    public string Reason { get; set; } = string.Empty;
}

