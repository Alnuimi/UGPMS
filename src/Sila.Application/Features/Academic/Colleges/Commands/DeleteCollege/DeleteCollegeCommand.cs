using MediatR;
using Sila.Domain.SharedKernel;

namespace Sila.Application.Features.Academic.Colleges.Commands.DeleteCollege;

public class DeleteCollegeCommand : IRequest<Result>
{
    public Guid Id { get; set; }
}


