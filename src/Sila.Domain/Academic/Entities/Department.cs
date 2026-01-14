using System.Collections.Generic;
using Sila.Domain.Academic.ValueObjects;
using Sila.Domain.SharedKernel;

namespace Sila.Domain.Academic.Entities;

/// <summary>
/// Represents a department within a college
/// Aggregate Root
/// </summary>
public class Department : AggregateRoot
{
    private readonly List<Student> _students = new();

    public string Name { get; private set; }
    public string Code { get; private set; }
    public Guid CollegeId { get; private set; }
    public Guid? HeadId { get; private set; }
    public DepartmentTeamSettings? TeamSettings { get; private set; }

    public IReadOnlyCollection<Student> Students => _students.AsReadOnly();

    // Private constructor for EF Core
    private Department()
    {
        Name = string.Empty;
        Code = string.Empty;
    }

    // Private constructor - only accessible through factory methods
    private Department(string name, string code, Guid collegeId)
    {
        if (string.IsNullOrWhiteSpace(name))
            throw new ArgumentException("Department name cannot be null or empty", nameof(name));

        if (string.IsNullOrWhiteSpace(code))
            throw new ArgumentException("Department code cannot be null or empty", nameof(code));

        if (collegeId == Guid.Empty)
            throw new ArgumentException("College ID cannot be empty", nameof(collegeId));

        Name = name;
        Code = code;
        CollegeId = collegeId;
    }

    // Private constructor for EF Core reconstruction
    private Department(Guid id, string name, string code, Guid collegeId, Guid? headId) : base(id)
    {
        if (string.IsNullOrWhiteSpace(name))
            throw new ArgumentException("Department name cannot be null or empty", nameof(name));

        if (string.IsNullOrWhiteSpace(code))
            throw new ArgumentException("Department code cannot be null or empty", nameof(code));

        if (collegeId == Guid.Empty)
            throw new ArgumentException("College ID cannot be empty", nameof(collegeId));

        Name = name;
        Code = code;
        CollegeId = collegeId;
        HeadId = headId;
    }

    /// <summary>
    /// Factory method to create a new Department
    /// </summary>
    public static Department Create(string name, string code, Guid collegeId)
    {
        var department = new Department(name, code, collegeId);
        department.TeamSettings = DepartmentTeamSettings.Create(5); // Default value
        return department;
    }

    /// <summary>
    /// Factory method to create a Department with a head assigned
    /// </summary>
    public static Department CreateWithHead(string name, string code, Guid collegeId, Guid headId)
    {
        if (headId == Guid.Empty)
            throw new ArgumentException("Head ID cannot be empty", nameof(headId));

        var department = new Department(name, code, collegeId);
        department.HeadId = headId;
        department.TeamSettings = DepartmentTeamSettings.Create(5); // Default value
        return department;
    }

    /// <summary>
    /// Factory method for EF Core reconstruction (internal use only)
    /// </summary>
    internal static Department Reconstruct(Guid id, string name, string code, Guid collegeId, Guid? headId, DepartmentTeamSettings? teamSettings = null)
    {
        var department = new Department(id, name, code, collegeId, headId);
        department.TeamSettings = teamSettings ?? DepartmentTeamSettings.Create(5);
        return department;
    }

    public void UpdateName(string name)
    {
        if (string.IsNullOrWhiteSpace(name))
            throw new ArgumentException("Department name cannot be null or empty", nameof(name));

        Name = name;
        MarkAsUpdated();
    }

    public void UpdateCode(string code)
    {
        if (string.IsNullOrWhiteSpace(code))
            throw new ArgumentException("Department code cannot be null or empty", nameof(code));

        Code = code;
        MarkAsUpdated();
    }

    public void AssignHead(Guid headId)
    {
        if (headId == Guid.Empty)
            throw new ArgumentException("Head ID cannot be empty", nameof(headId));

        HeadId = headId;
        MarkAsUpdated();
    }

    public void RemoveHead()
    {
        HeadId = null;
        MarkAsUpdated();
    }

    public void AddStudent(Student student)
    {
        if (student == null)
            throw new ArgumentNullException(nameof(student));

        if (_students.Any(s => s.Id == student.Id))
            throw new InvalidOperationException("Student already exists in this department");

        _students.Add(student);
        MarkAsUpdated();
    }

    public void RemoveStudent(Student student)
    {
        if (student == null)
            throw new ArgumentNullException(nameof(student));

        if (!_students.Remove(student))
            throw new InvalidOperationException("Student not found in this department");

        MarkAsUpdated();
    }

    /// <summary>
    /// Update team settings for the department
    /// </summary>
    public void UpdateTeamSettings(DepartmentTeamSettings settings)
    {
        if (settings == null)
            throw new ArgumentNullException(nameof(settings));

        TeamSettings = settings;
        MarkAsUpdated();
    }
}

