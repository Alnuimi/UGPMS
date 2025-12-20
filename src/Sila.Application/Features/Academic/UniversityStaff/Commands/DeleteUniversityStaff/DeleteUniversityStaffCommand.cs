using MediatR;
using Sila.Domain.SharedKernel;

namespace Sila.Application.Features.Academic.UniversityStaff.Commands.DeleteUniversityStaff;

public class DeleteUniversityStaffCommand : IRequest<Result>
{
    public Guid Id { get; set; }
}

