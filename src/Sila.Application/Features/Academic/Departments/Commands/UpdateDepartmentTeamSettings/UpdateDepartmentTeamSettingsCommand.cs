using MediatR;
using Sila.Domain.SharedKernel;

namespace Sila.Application.Features.Academic.Departments.Commands.UpdateDepartmentTeamSettings;

public class UpdateDepartmentTeamSettingsCommand : IRequest<Result>
{
    public Guid DepartmentId { get; set; }
    public int DefaultMaxMembers { get; set; }
    public Guid StaffId { get; set; } // Department head ID (from controller)
}

