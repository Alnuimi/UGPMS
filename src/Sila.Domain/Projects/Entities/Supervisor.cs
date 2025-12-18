using Sila.Domain.SharedKernel;

namespace Sila.Domain.Projects.Entities;

/// <summary>
/// Represents a supervisor assigned to a graduation project
/// </summary>
public class Supervisor : BaseEntity
{
    public Guid StaffId { get; private set; }
    public Guid ProjectId { get; private set; }
    public SupervisorRole Role { get; private set; }
    public DateTime AssignedDate { get; private set; }

    private Supervisor() { } // For EF Core

    public Supervisor(Guid staffId, Guid projectId, SupervisorRole role)
    {
        if (staffId == Guid.Empty)
            throw new ArgumentException("Staff ID cannot be empty", nameof(staffId));

        if (projectId == Guid.Empty)
            throw new ArgumentException("Project ID cannot be empty", nameof(projectId));

        StaffId = staffId;
        ProjectId = projectId;
        Role = role;
        AssignedDate = DateTime.UtcNow;
    }

    public Supervisor(Guid id, Guid staffId, Guid projectId, SupervisorRole role, DateTime assignedDate) : base(id)
    {
        if (staffId == Guid.Empty)
            throw new ArgumentException("Staff ID cannot be empty", nameof(staffId));

        if (projectId == Guid.Empty)
            throw new ArgumentException("Project ID cannot be empty", nameof(projectId));

        StaffId = staffId;
        ProjectId = projectId;
        Role = role;
        AssignedDate = assignedDate;
    }

    public void ChangeRole(SupervisorRole newRole)
    {
        Role = newRole;
        MarkAsUpdated();
    }
}

/// <summary>
/// Enum representing supervisor role
/// </summary>
public enum SupervisorRole
{
    Primary = 1,
    Secondary = 2
}

