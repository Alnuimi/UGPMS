using Sila.Domain.Academic.ValueObjects;
using Sila.Domain.SharedKernel;

namespace Sila.Domain.Academic.Entities;

/// <summary>
/// Represents a university staff member
/// </summary>
public class UniversityStaff : BaseEntity
{
    public string StaffNumber { get; private set; }
    public string Name { get; private set; }
    public string Email { get; private set; }
    public AcademicRank AcademicRank { get; private set; }
    public Guid DepartmentId { get; private set; }
    public bool IsHead {get; private set;}

    // Private constructor for EF Core
    private UniversityStaff()
    {
        StaffNumber = string.Empty;
        Name = string.Empty;
        Email = string.Empty;
        AcademicRank = ValueObjects.AcademicRank.TeachingAssistant;
    }

    // Private constructor - only accessible through factory methods
    private UniversityStaff(string staffNumber, string name, string email, AcademicRank academicRank, Guid departmentId)
    {
        if (string.IsNullOrWhiteSpace(staffNumber))
            throw new ArgumentException("Staff number cannot be null or empty", nameof(staffNumber));

        if (string.IsNullOrWhiteSpace(name))
            throw new ArgumentException("Staff name cannot be null or empty", nameof(name));

        if (string.IsNullOrWhiteSpace(email))
            throw new ArgumentException("Staff email cannot be null or empty", nameof(email));

        if (!IsValidEmail(email))
            throw new ArgumentException("Invalid email format", nameof(email));

        if (academicRank == null)
            throw new ArgumentNullException(nameof(academicRank));

        if (departmentId == Guid.Empty)
            throw new ArgumentException("Department ID cannot be empty", nameof(departmentId));

        StaffNumber = staffNumber;
        Name = name;
        Email = email;
        AcademicRank = academicRank;
        DepartmentId = departmentId;
        IsHead = false;
    }

    // Private constructor for EF Core reconstruction
    private UniversityStaff(Guid id, string staffNumber, string name, string email, AcademicRank academicRank, Guid departmentId) : base(id)
    {
        if (string.IsNullOrWhiteSpace(staffNumber))
            throw new ArgumentException("Staff number cannot be null or empty", nameof(staffNumber));

        if (string.IsNullOrWhiteSpace(name))
            throw new ArgumentException("Staff name cannot be null or empty", nameof(name));

        if (string.IsNullOrWhiteSpace(email))
            throw new ArgumentException("Staff email cannot be null or empty", nameof(email));

        if (!IsValidEmail(email))
            throw new ArgumentException("Invalid email format", nameof(email));

        if (academicRank == null)
            throw new ArgumentNullException(nameof(academicRank));

        if (departmentId == Guid.Empty)
            throw new ArgumentException("Department ID cannot be empty", nameof(departmentId));

        StaffNumber = staffNumber;
        Name = name;
        Email = email;
        AcademicRank = academicRank;
        DepartmentId = departmentId;
        IsHead = false;
    }

    /// <summary>
    /// Factory method to create a new UniversityStaff
    /// </summary>
    public static UniversityStaff Create(string staffNumber, string name, string email, AcademicRank academicRank, Guid departmentId)
    {
        return new UniversityStaff(staffNumber, name, email, academicRank, departmentId);
    }

    /// <summary>
    /// Factory method for EF Core reconstruction (internal use only)
    /// </summary>
    internal static UniversityStaff Reconstruct(Guid id, string staffNumber, string name, string email, AcademicRank academicRank, Guid departmentId)
    {
        return new UniversityStaff(id, staffNumber, name, email, academicRank, departmentId);
    }

    public void UpdateName(string name)
    {
        if (string.IsNullOrWhiteSpace(name))
            throw new ArgumentException("Staff name cannot be null or empty", nameof(name));

        Name = name;
        MarkAsUpdated();
    }

    public void UpdateEmail(string email)
    {
        if (string.IsNullOrWhiteSpace(email))
            throw new ArgumentException("Staff email cannot be null or empty", nameof(email));

        if (!IsValidEmail(email))
            throw new ArgumentException("Invalid email format", nameof(email));

        Email = email;
        MarkAsUpdated();
    }

    public void UpdateAcademicRank(AcademicRank academicRank)
    {
        if (academicRank == null)
            throw new ArgumentNullException(nameof(academicRank));

        AcademicRank = academicRank;
        MarkAsUpdated();
    }

    public void ChangeDepartment(Guid departmentId)
    {
        if (departmentId == Guid.Empty)
            throw new ArgumentException("Department ID cannot be empty", nameof(departmentId));

        DepartmentId = departmentId;
        MarkAsUpdated();
    }

    private static bool IsValidEmail(string email)
    {
        try
        {
            var addr = new System.Net.Mail.MailAddress(email);
            return addr.Address == email;
        }
        catch
        {
            return false;
        }
    }
}

