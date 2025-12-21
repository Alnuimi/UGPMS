using MediatR;
using Sila.Application.Features.Projects.GraduationProjects.Dtos;
using Sila.Domain.SharedKernel;

namespace Sila.Application.Features.Projects.GraduationProjects.Queries.GetAllGraduationProjects;

public class GetAllGraduationProjectsQuery : IRequest<Result<List<GraduationProjectDto>>>
{
}

