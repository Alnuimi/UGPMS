using MediatR;
using Sila.Application.Features.Academic.Departments.Dtos;
using Sila.Domain.SharedKernel;

namespace Sila.Application.Features.Academic.Departments.Queries.GetDepartmentTeamSettings;

public class GetDepartmentTeamSettingsQuery : IRequest<Result<DepartmentTeamSettingsDto>>
{
    public Guid DepartmentId { get; set; }
}

