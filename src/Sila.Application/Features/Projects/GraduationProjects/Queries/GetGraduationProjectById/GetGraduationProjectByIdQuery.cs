using MediatR;
using Sila.Application.Features.Projects.GraduationProjects.Dtos;

namespace Sila.Application.Features.Projects.GraduationProjects.Queries.GetGraduationProjectById;

public class GetGraduationProjectByIdQuery : IRequest<GraduationProjectDto>
{
    public Guid Id { get; set; }
}

