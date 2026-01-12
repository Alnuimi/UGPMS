using Sila.Domain.SharedKernel;

namespace Sila.Domain.Common.Entities;

/// <summary>
/// Represents a domain event stored in the outbox for reliable event publishing
/// </summary>
public class OutboxMessage : BaseEntity
{
    public string Type { get; private set; }
    public string Content { get; private set; }
    public DateTimeOffset OccurredOn { get; private set; }
    public DateTimeOffset? ProcessedOn { get; private set; }
    public string? Error { get; private set; }

    // Private constructor for EF Core
    private OutboxMessage()
    {
        Type = string.Empty;
        Content = string.Empty;
    }

    // Private constructor - only accessible through factory methods
    private OutboxMessage(string type, string content, DateTimeOffset occurredOn)
    {
        if (string.IsNullOrWhiteSpace(type))
            throw new ArgumentException("Type cannot be null or empty", nameof(type));

        if (string.IsNullOrWhiteSpace(content))
            throw new ArgumentException("Content cannot be null or empty", nameof(content));

        Type = type;
        Content = content;
        OccurredOn = occurredOn;
    }

    /// <summary>
    /// Factory method to create a new OutboxMessage from a domain event
    /// </summary>
    public static OutboxMessage Create(IDomainEvent domainEvent, string serializedContent)
    {
        if (domainEvent == null)
            throw new ArgumentNullException(nameof(domainEvent));

        if (string.IsNullOrWhiteSpace(serializedContent))
            throw new ArgumentException("Serialized content cannot be null or empty", nameof(serializedContent));

        return new OutboxMessage(
            domainEvent.GetType().AssemblyQualifiedName!,
            serializedContent,
            domainEvent.OccurredOn);
    }

    /// <summary>
    /// Mark the message as processed
    /// </summary>
    public void MarkAsProcessed()
    {
        if (ProcessedOn.HasValue)
            return;

        ProcessedOn = DateTimeOffset.UtcNow;
        MarkAsUpdated();
    }

    /// <summary>
    /// Mark the message as failed with an error message
    /// </summary>
    public void MarkAsFailed(string error)
    {
        if (string.IsNullOrWhiteSpace(error))
            throw new ArgumentException("Error message cannot be null or empty", nameof(error));

        Error = error;
        MarkAsUpdated();
    }
}

