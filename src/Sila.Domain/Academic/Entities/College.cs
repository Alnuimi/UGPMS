using System.Collections.Generic;
using Sila.Domain.SharedKernel;

namespace Sila.Domain.Academic.Entities;

/// <summary>
/// Represents a college in the university
/// Aggregate Root
/// </summary>
public class College : AggregateRoot
{
    private readonly List<Department> _departments = new();

    public string Name { get; private set; }
    public string Code { get; private set; }

    public IReadOnlyCollection<Department> Departments => _departments.AsReadOnly();

    // Private constructor for EF Core
    private College()
    {
        Name = string.Empty;
        Code = string.Empty;
    }

    // Private constructor - only accessible through factory methods
    private College(string name, string code)
    {
        if (string.IsNullOrWhiteSpace(name))
            throw new ArgumentException("College name cannot be null or empty", nameof(name));

        if (string.IsNullOrWhiteSpace(code))
            throw new ArgumentException("College code cannot be null or empty", nameof(code));

        Name = name;
        Code = code;
    }

    // Private constructor for EF Core reconstruction
    private College(Guid id, string name, string code) : base(id)
    {
        if (string.IsNullOrWhiteSpace(name))
            throw new ArgumentException("College name cannot be null or empty", nameof(name));

        if (string.IsNullOrWhiteSpace(code))
            throw new ArgumentException("College code cannot be null or empty", nameof(code));

        Name = name;
        Code = code;
    }

    /// <summary>
    /// Factory method to create a new College
    /// </summary>
    public static College Create(string name, string code)
    {
        return new College(name, code);
    }

    /// <summary>
    /// Factory method for EF Core reconstruction (internal use only)
    /// </summary>
    internal static College Reconstruct(Guid id, string name, string code)
    {
        return new College(id, name, code);
    }

    public void UpdateName(string name)
    {
        if (string.IsNullOrWhiteSpace(name))
            throw new ArgumentException("College name cannot be null or empty", nameof(name));

        Name = name;
        MarkAsUpdated();
    }

    public void UpdateCode(string code)
    {
        if (string.IsNullOrWhiteSpace(code))
            throw new ArgumentException("College code cannot be null or empty", nameof(code));

        Code = code;
        MarkAsUpdated();
    }

    public void AddDepartment(Department department)
    {
        if (department == null)
            throw new ArgumentNullException(nameof(department));

        if (_departments.Any(d => d.Id == department.Id))
            throw new InvalidOperationException("Department already exists in this college");

        _departments.Add(department);
        MarkAsUpdated();
    }

    public void RemoveDepartment(Department department)
    {
        if (department == null)
            throw new ArgumentNullException(nameof(department));

        if (!_departments.Remove(department))
            throw new InvalidOperationException("Department not found in this college");

        MarkAsUpdated();
    }
}

