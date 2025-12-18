using Sila.Domain.SharedKernel;

namespace Sila.Domain.Academic.Entities;

/// <summary>
/// Represents a student enrolled in a department
/// </summary>
public class Student : BaseEntity
{
    public string StudentNumber { get; private set; }
    public string Name { get; private set; }
    public string Email { get; private set; }
    public string? PhoneNumber { get; private set; }
    public Guid DepartmentId { get; private set; }
    public DateTime EnrollmentDate { get; private set; }

    private Student()
    {
        StudentNumber = string.Empty;
        Name = string.Empty;
        Email = string.Empty;
    } // For EF Core

    public Student(string studentNumber, string name, string email, Guid departmentId)
    {
        if (string.IsNullOrWhiteSpace(studentNumber))
            throw new ArgumentException("Student number cannot be null or empty", nameof(studentNumber));

        if (string.IsNullOrWhiteSpace(name))
            throw new ArgumentException("Student name cannot be null or empty", nameof(name));

        if (string.IsNullOrWhiteSpace(email))
            throw new ArgumentException("Student email cannot be null or empty", nameof(email));

        if (!IsValidEmail(email))
            throw new ArgumentException("Invalid email format", nameof(email));

        if (departmentId == Guid.Empty)
            throw new ArgumentException("Department ID cannot be empty", nameof(departmentId));

        StudentNumber = studentNumber;
        Name = name;
        Email = email;
        DepartmentId = departmentId;
        EnrollmentDate = DateTime.UtcNow;
    }

    public Student(Guid id, string studentNumber, string name, string email, Guid departmentId, DateTime enrollmentDate) : base(id)
    {
        if (string.IsNullOrWhiteSpace(studentNumber))
            throw new ArgumentException("Student number cannot be null or empty", nameof(studentNumber));

        if (string.IsNullOrWhiteSpace(name))
            throw new ArgumentException("Student name cannot be null or empty", nameof(name));

        if (string.IsNullOrWhiteSpace(email))
            throw new ArgumentException("Student email cannot be null or empty", nameof(email));

        if (!IsValidEmail(email))
            throw new ArgumentException("Invalid email format", nameof(email));

        if (departmentId == Guid.Empty)
            throw new ArgumentException("Department ID cannot be empty", nameof(departmentId));

        StudentNumber = studentNumber;
        Name = name;
        Email = email;
        DepartmentId = departmentId;
        EnrollmentDate = enrollmentDate;
    }

    public void UpdateName(string name)
    {
        if (string.IsNullOrWhiteSpace(name))
            throw new ArgumentException("Student name cannot be null or empty", nameof(name));

        Name = name;
        MarkAsUpdated();
    }

    public void UpdateEmail(string email)
    {
        if (string.IsNullOrWhiteSpace(email))
            throw new ArgumentException("Student email cannot be null or empty", nameof(email));

        if (!IsValidEmail(email))
            throw new ArgumentException("Invalid email format", nameof(email));

        Email = email;
        MarkAsUpdated();
    }

    public void ChangeDepartment(Guid departmentId)
    {
        if (departmentId == Guid.Empty)
            throw new ArgumentException("Department ID cannot be empty", nameof(departmentId));

        DepartmentId = departmentId;
        MarkAsUpdated();
    }

    public void UpdatePhoneNumber(string? phoneNumber)
    {
        PhoneNumber = phoneNumber;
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

