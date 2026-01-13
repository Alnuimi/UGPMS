using MediatR;
using Sila.Domain.SharedKernel;

namespace Sila.Application.Features.Projects.GraduationProjects.Commands.ScheduleDiscussion;

public class ScheduleDiscussionCommand : IRequest<Result<Unit>>
{
    public Guid ProjectId { get; set; }
    public DateTimeOffset DiscussionDate { get; set; }
    public Guid ChairpersonId { get; set; }
    public List<Guid> MemberIds { get; set; } = new();
}

