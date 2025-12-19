using MediatR;
using Sila.Domain.SharedKernel;

namespace Sila.Application.Features.Academic.Colleges.Commands.CreateCollege;

public class CreateCollegeCommand : IRequest<Result<Guid>>
{
    public string Name { get; set; } = string.Empty;
    public string Code { get; set; } = string.Empty;
}

