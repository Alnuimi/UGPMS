using MediatR;
using Sila.Domain.SharedKernel;

namespace Sila.Application.Features.Projects.GraduationProjects.Commands.DeleteGraduationProject;

public class DeleteGraduationProjectCommand : IRequest<Result<Unit>>
{
    public Guid Id { get; set; }
}

