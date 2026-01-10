using MediatR;
using Sila.Domain.SharedKernel;

namespace Sila.Application.Features.Projects.GraduationProjects.Commands.ApproveDiscussion;

/// <summary>
/// Command to approve a proposed discussion (by department head)
/// </summary>
public class ApproveDiscussionCommand : IRequest<Result<Unit>>
{
    public Guid ProjectId { get; set; }
    public Guid DiscussionId { get; set; }
    public Guid ApprovedBy { get; set; }
}

