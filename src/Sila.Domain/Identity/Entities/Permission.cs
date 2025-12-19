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

    // Private constructor for EF Core
    private Permission()
    {
        Name = string.Empty;
        Description = string.Empty;
        Category = string.Empty;
    }

    // Private constructor - only accessible through factory methods
    private Permission(string name, string description, string category)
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

    // Private constructor for EF Core reconstruction
    private Permission(Guid id, string name, string description, string category) : base(id)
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

    /// <summary>
    /// Factory method to create a new Permission
    /// </summary>
    public static Permission Create(string name, string description, string category)
    {
        return new Permission(name, description, category);
    }

    /// <summary>
    /// Factory method for EF Core reconstruction (internal use only)
    /// </summary>
    internal static Permission Reconstruct(Guid id, string name, string description, string category)
    {
        return new Permission(id, name, description, category);
    }

    public void UpdateDescription(string description)
    {
        if (string.IsNullOrWhiteSpace(description))
            throw new ArgumentException("Permission description cannot be null or empty", nameof(description));

        Description = description;
        MarkAsUpdated();
    }
}

