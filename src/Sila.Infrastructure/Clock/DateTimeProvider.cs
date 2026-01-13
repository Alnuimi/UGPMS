using Sila.Application.Common.Clock;

namespace Sila.Infrastructure.Clock;

internal sealed class DateTimeProvider : IDateTimeProvider
{
    public DateTime UtcNow => DateTime.UtcNow;

    public DateTimeOffset UtcNowOffSet =>  DateTimeOffset.UtcNow;
}