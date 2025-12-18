using MediatR;

namespace Sila.Application.Features.Academic.UniversityStaff.Commands.DeleteUniversityStaff;

public class DeleteUniversityStaffCommand : IRequest<Unit>
{
    public Guid Id { get; set; }
}

