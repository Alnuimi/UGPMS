using System;
using MediatR;
using Sila.Application.Features.Projects.GraduationProjects.Dtos;
using Sila.Domain.SharedKernel;

namespace Sila.Application.Features.Projects.GraduationProjects.Queries.GetProjectsByDepartment;

public class GetProjectsByDepartmentQuery :  IRequest<Result<List<GraduationProjectDto>>>
{
    public Guid DepartmentId {get; set;}
}
