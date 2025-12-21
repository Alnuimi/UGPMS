using MediatR;
using Sila.Application.Features.Projects.GraduationProjects.Dtos;
using Sila.Domain.SharedKernel;

namespace Sila.Application.Features.Projects.GraduationProjects.Queries.GetGraduationProjectById;

public class GetGraduationProjectByIdQuery : IRequest<Result<GraduationProjectDto>>
{
    public Guid Id { get; set; }
}

