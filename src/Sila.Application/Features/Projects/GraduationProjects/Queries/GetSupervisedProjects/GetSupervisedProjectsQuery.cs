using MediatR;
using Sila.Application.Features.Projects.GraduationProjects.Dtos;
using Sila.Domain.SharedKernel;

namespace Sila.Application.Features.Projects.GraduationProjects.Queries.GetSupervisedProjects;

public class GetSupervisedProjectsQuery : IRequest<Result<List<GraduationProjectDto>>>
{
    public Guid SupervisorStaffId { get; set; }
}
