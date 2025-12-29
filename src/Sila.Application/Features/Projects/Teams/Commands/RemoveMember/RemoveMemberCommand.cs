using MediatR;
using Sila.Domain.SharedKernel;

namespace Sila.Application.Features.Projects.Teams.Commands.RemoveMember;

public  sealed class RemoveMemberCommand : IRequest<Result<Unit>>
{
    public Guid TeamId { get; set; }
    public Guid MemberId { get; set; }
    public Guid? RequestedByStudentId { get; set; }
}
