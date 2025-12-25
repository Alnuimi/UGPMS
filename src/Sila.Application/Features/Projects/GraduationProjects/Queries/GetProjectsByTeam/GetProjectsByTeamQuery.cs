using MediatR;
using Sila.Application.Features.Projects.GraduationProjects.Dtos;
using Sila.Domain.SharedKernel;

namespace Sila.Application.Features.Projects.GraduationProjects.Queries.GetProjectsByTeam;

public class GetProjectsByTeamQuery : IRequest<Result<List<GraduationProjectDto>>>
{
    public Guid TeamId { get; set; }
    public Guid? StudentId { get; set; } // Optional: for security verification in Handler
}
