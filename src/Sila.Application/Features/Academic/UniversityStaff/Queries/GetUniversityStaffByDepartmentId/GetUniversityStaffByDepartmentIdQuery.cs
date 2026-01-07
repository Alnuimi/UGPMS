using MediatR;
using Sila.Application.Features.Academic.UniversityStaff.Dtos;
using Sila.Domain.SharedKernel;

namespace Sila.Application.Features.Academic.UniversityStaff.Queries.GetUniversityStaffByDepartmentId;

public record GetUniversityStaffByDepartmentIdQuery(Guid DepartmentId) : IRequest<Result<List<UniversityStaffDto>>>;

