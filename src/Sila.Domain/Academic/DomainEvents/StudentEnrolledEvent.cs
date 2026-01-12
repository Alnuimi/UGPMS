using Sila.Domain.SharedKernel;

namespace Sila.Domain.Academic.DomainEvents;

/// <summary>
/// Domain event raised when a student is enrolled in a department
/// </summary>
public class StudentEnrolledEvent : IDomainEvent
{
    public Guid StudentId { get; }
    public string StudentNumber { get; }
    public string StudentName { get; }
    public Guid DepartmentId { get; }
    public string DepartmentName { get; }
    public DateTimeOffset EnrollmentDate { get; }
    public DateTimeOffset OccurredOn { get; }

    public StudentEnrolledEvent(
        Guid studentId,
        string studentNumber,
        string studentName,
        Guid departmentId,
        string departmentName,
        DateTimeOffset enrollmentDate)
    {
        StudentId = studentId;
        StudentNumber = studentNumber;
        StudentName = studentName;
        DepartmentId = departmentId;
        DepartmentName = departmentName;
        EnrollmentDate = enrollmentDate;
        OccurredOn = DateTimeOffset.UtcNow;
    }
}

