namespace Sila.Infrastructure.Outbox;

public sealed class OutboxMessage
{
    public OutboxMessage(Guid id, string type, string content, DateTime occurredOn)
    {
        Id = id;
        Type = type;
        Content = content;
        OccurredOn = occurredOn;
    }
    public Guid Id { get; init; }
    public string Type { get; init; }
    public string Content { get; init; }
    public DateTime OccurredOn { get; init; }
    public DateTime? ProcessedOn { get; init; }
    public string? Error { get; init; }
}