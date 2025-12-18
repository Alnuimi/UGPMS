using MediatR;

namespace Sila.Application.Features.Academic.Colleges.Commands.CreateCollege;

public class CreateCollegeCommand : IRequest<Guid>
{
    public string Name { get; set; } = string.Empty;
    public string Code { get; set; } = string.Empty;
}

