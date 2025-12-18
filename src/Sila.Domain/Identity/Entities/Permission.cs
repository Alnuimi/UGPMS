using Sila.Domain.SharedKernel;

namespace Sila.Domain.Identity.Entities;

/// <summary>
/// Represents a permission in the system
/// </summary>
public class Permission : BaseEntity
{
    public string Name { get; private set; }
    public string Description { get; private set; }
    public string Category { get; private set; }

    private Permission()
    {
        Name = string.Empty;
        Description = string.Empty;
        Category = string.Empty;
    } // For EF Core

    public Permission(string name, string description, string category)
    {
        if (string.IsNullOrWhiteSpace(name))
            throw new ArgumentException("Permission name cannot be null or empty", nameof(name));

        if (string.IsNullOrWhiteSpace(description))
            throw new ArgumentException("Permission description cannot be null or empty", nameof(description));

        if (string.IsNullOrWhiteSpace(category))
            throw new ArgumentException("Permission category cannot be null or empty", nameof(category));

        Name = name;
        Description = description;
        Category = category;
    }

    public Permission(Guid id, string name, string description, string category) : base(id)
    {
        if (string.IsNullOrWhiteSpace(name))
            throw new ArgumentException("Permission name cannot be null or empty", nameof(name));

        if (string.IsNullOrWhiteSpace(description))
            throw new ArgumentException("Permission description cannot be null or empty", nameof(description));

        if (string.IsNullOrWhiteSpace(category))
            throw new ArgumentException("Permission category cannot be null or empty", nameof(category));

        Name = name;
        Description = description;
        Category = category;
    }

    public void UpdateDescription(string description)
    {
        if (string.IsNullOrWhiteSpace(description))
            throw new ArgumentException("Permission description cannot be null or empty", nameof(description));

        Description = description;
        MarkAsUpdated();
    }
}

