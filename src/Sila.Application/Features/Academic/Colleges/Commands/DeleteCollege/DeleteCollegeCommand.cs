using MediatR;

namespace Sila.Application.Features.Academic.Colleges.Commands.DeleteCollege;

public class DeleteCollegeCommand : IRequest<Unit>
{
    public Guid Id { get; set; }
}


