using MediatR;
using Sila.Application.Features.Projects.GraduationProjects.Dtos;

namespace Sila.Application.Features.Projects.GraduationProjects.Queries.GetAllGraduationProjects;

public class GetAllGraduationProjectsQuery : IRequest<List<GraduationProjectDto>>
{
}

