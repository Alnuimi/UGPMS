using MediatR;
using Sila.Domain.SharedKernel;

namespace Sila.Application.Features.Projects.GraduationProjects.Commands.CancelDiscussion;

/// <summary>
/// Command to cancel a discussion
/// </summary>
public class CancelDiscussionCommand : IRequest<Result<Unit>>
{
    public Guid ProjectId { get; set; }
    public Guid DiscussionId { get; set; }
    public Guid CancelledBy { get; set; }
    public string? Reason { get; set; }
}

