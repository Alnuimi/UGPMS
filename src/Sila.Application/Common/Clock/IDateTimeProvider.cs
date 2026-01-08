namespace Sila.Application.Common.Clock;

public interface IDateTimeProvider
{
    DateTime UtcNow { get; }
    DateTimeOffset Now { get; }
}
