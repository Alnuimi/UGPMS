namespace Sila.Infrastructure.Notifications;

/// <summary>
/// Options for discussion reminder notifications
/// </summary>
public class DiscussionReminderOptions
{
    public const string SectionName = "DiscussionReminders";

    /// <summary>
    /// Days before discussion to send reminders (e.g., [7, 3, 1])
    /// </summary>
    public int[] ReminderDays { get; set; } = [7, 3, 1];

    /// <summary>
    /// Time of day to check for reminders (HH:mm format, e.g., "09:00")
    /// </summary>
    public string CheckTime { get; set; } = "09:00";

    /// <summary>
    /// Interval in hours to run the reminder check (default: 24 hours)
    /// </summary>
    public int CheckIntervalHours { get; set; } = 24;
}

