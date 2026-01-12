using Sila.Domain.SharedKernel;

namespace Sila.Domain.Projects.DomainEvents;

/// <summary>
/// Domain event raised as a reminder before discussion date
/// </summary>
public class DiscussionReminderEvent : IDomainEvent
{
    public Guid ProjectId { get; }
    public Guid DiscussionId { get; }
    public DateTime ScheduledDate { get; }
    public int DaysUntilDiscussion { get; }
    public ReminderType ReminderType { get; }
    public DateTimeOffset OccurredOn { get; }

    public DiscussionReminderEvent(
        Guid projectId,
        Guid discussionId,
        DateTime scheduledDate,
        int daysUntilDiscussion,
        ReminderType reminderType)
    {
        ProjectId = projectId;
        DiscussionId = discussionId;
        ScheduledDate = scheduledDate;
        DaysUntilDiscussion = daysUntilDiscussion;
        ReminderType = reminderType;
        OccurredOn = DateTimeOffset.UtcNow;
    }
}

/// <summary>
/// Type of reminder
/// </summary>
public enum ReminderType
{
    SevenDaysBefore = 7,
    ThreeDaysBefore = 3,
    OneDayBefore = 1
}

