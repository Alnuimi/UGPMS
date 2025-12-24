using MediatR;
using Sila.Domain.SharedKernel;

namespace Sila.Application.Features.Projects.Teams.Commands.InviteMember;

public class InviteMemberCommand : IRequest<Result<Guid>>
{
    public Guid TeamId { get; set; }
    public string? StudentNumber { get; set; }
    public string? Email { get; set; }
    public string? PhoneNumber { get; set; }
    public Guid InvitedByStudentId { get; set; } // المستخدم الحالي الذي يرسل الدعوة
}

