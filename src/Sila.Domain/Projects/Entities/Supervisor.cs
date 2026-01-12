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
    public DateTimeOffset AssignedDate { get; private set; }

    // Private constructor for EF Core
    private Supervisor() { }

    // Private constructor - only accessible through factory methods
    private Supervisor(Guid staffId, Guid projectId, SupervisorRole role)
    {
        if (staffId == Guid.Empty)
            throw new ArgumentException("Staff ID cannot be empty", nameof(staffId));

        if (projectId == Guid.Empty)
            throw new ArgumentException("Project ID cannot be empty", nameof(projectId));

        StaffId = staffId;
        ProjectId = projectId;
        Role = role;
        AssignedDate = DateTimeOffset.UtcNow;
    }

    // Private constructor for EF Core reconstruction
    private Supervisor(Guid id, Guid staffId, Guid projectId, SupervisorRole role, DateTimeOffset assignedDate) : base(id)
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

    /// <summary>
    /// Factory method to create a new Supervisor
    /// </summary>
    public static Supervisor Create(Guid staffId, Guid projectId, SupervisorRole role)
    {
        return new Supervisor(staffId, projectId, role);
    }

    /// <summary>
    /// Factory method for EF Core reconstruction (internal use only)
    /// </summary>
    internal static Supervisor Reconstruct(Guid id, Guid staffId, Guid projectId, SupervisorRole role, DateTime assignedDate)
    {
        return new Supervisor(id, staffId, projectId, role, assignedDate);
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

