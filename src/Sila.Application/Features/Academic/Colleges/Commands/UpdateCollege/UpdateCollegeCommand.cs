using MediatR;

namespace Sila.Application.Features.Academic.Colleges.Commands.UpdateCollege;

public class UpdateCollegeCommand : IRequest<Unit>
{
    public Guid Id { get; set; }
    public string Name { get; set; } = string.Empty;
    public string Code { get; set; } = string.Empty;
}

