using Microsoft.Extensions.DependencyInjection;
using Microsoft.Extensions.Logging;
using Microsoft.Extensions.Options;
using Quartz;
using Sila.Application.Common.Clock;
using Sila.Application.Common.Interfaces;
using Sila.Application.Common.Notifications;
using Sila.Domain.Academic.Repositories;
using Sila.Domain.Common;
using Sila.Domain.Common.Entities;
using Sila.Domain.Common.Repositories;
using Sila.Domain.Common.ValueObjects;
using Sila.Domain.Identity.Repositories;
using Sila.Domain.Projects.Repositories;
using Sila.Domain.Projects.ValueObjects;
using Sila.Infrastructure.Notifications;

namespace Sila.Infrastructure.Notifications;

/// <summary>
/// Background job that sends reminder notifications for upcoming discussions
/// </summary>
internal sealed class DiscussionReminderJob : IJob
{
    private readonly IServiceProvider _serviceProvider;
    private readonly IDateTimeProvider _dateTimeProvider;
    private readonly DiscussionReminderOptions _options;
    private readonly ILogger<DiscussionReminderJob> _logger;

    public DiscussionReminderJob(
        IServiceProvider serviceProvider,
        IDateTimeProvider dateTimeProvider,
        IOptions<DiscussionReminderOptions> options,
        ILogger<DiscussionReminderJob> logger)
    {
        _serviceProvider = serviceProvider;
        _dateTimeProvider = dateTimeProvider;
        _options = options.Value;
        _logger = logger;
    }

    public async Task Execute(IJobExecutionContext context)
    {
        _logger.LogInformation("Starting discussion reminder job at {Time}", _dateTimeProvider.UtcNow);

        using var scope = _serviceProvider.CreateScope();
        var projectRepository = scope.ServiceProvider.GetRequiredService<IGraduationProjectRepository>();
        var notificationRepository = scope.ServiceProvider.GetRequiredService<INotificationRepository>();
        var notificationService = scope.ServiceProvider.GetRequiredService<INotificationService>();
        var userRepository = scope.ServiceProvider.GetRequiredService<IUserRepository>();
        var teamRepository = scope.ServiceProvider.GetRequiredService<ITeamRepository>();
        var unitOfWork = scope.ServiceProvider.GetRequiredService<IUnitOfWork>();

        var notificationsSent = 0;

        try
        {
            foreach (var reminderDays in _options.ReminderDays)
            {
                var discussions = await projectRepository.GetDiscussionsNeedingRemindersAsync(
                    reminderDays,
                    context.CancellationToken);

                _logger.LogInformation(
                    "Found {Count} discussions needing {Days}-day reminders",
                    discussions.Count(),
                    reminderDays);

                foreach (var (project, committee) in discussions)
                {
                    try
                    {
                        // Check if reminder already sent for this discussion and day
                        var reminderKey = $"DiscussionReminder_{committee.Id}_{reminderDays}";
                        var existingNotification = await notificationRepository.GetByUserIdAsync(
                            Guid.Empty, // We'll check by RelatedEntityId instead
                            context.CancellationToken);

                        // Get all recipients
                        var recipients = await GetRecipientsAsync(
                            project,
                            committee,
                            userRepository,
                            teamRepository,
                            context.CancellationToken);

                        foreach (var recipient in recipients)
                        {
                            // Check if notification already sent
                            var userNotifications = await notificationRepository.GetByUserIdAsync(
                                recipient.UserId,
                                context.CancellationToken);

                            var alreadyNotified = userNotifications.Any(n =>
                                n.RelatedEntityId == committee.Id &&
                                n.RelatedEntityType == "DiscussionCommittee" &&
                                n.Message.Contains($"{reminderDays} يوم"));

                            if (alreadyNotified)
                            {
                                _logger.LogDebug(
                                    "Reminder already sent to user {UserId} for discussion {DiscussionId} ({Days} days)",
                                    recipient.UserId,
                                    committee.Id,
                                    reminderDays);
                                continue;
                            }

                            // Create notification
                            var (title, message) = GetReminderContent(
                                project.Title.Value,
                                committee.ScheduledDate!.Value,
                                reminderDays);

                            var notification = Notification.Create(
                                recipient.UserId,
                                recipient.UserType,
                                title,
                                message,
                                NotificationType.DiscussionScheduled,
                                committee.Id,
                                "DiscussionCommittee");

                            await notificationRepository.AddAsync(notification, context.CancellationToken);

                            // Send real-time notification
                            var notificationDto = NotificationHelper.ToDto(notification);

                            await notificationService.SendNotificationToUserAsync(
                                recipient.UserId,
                                notificationDto,
                                context.CancellationToken);

                            notificationsSent++;
                            _logger.LogDebug(
                                "Sent {Days}-day reminder to user {UserId} for discussion {DiscussionId}",
                                reminderDays,
                                recipient.UserId,
                                committee.Id);
                        }
                    }
                    catch (Exception ex)
                    {
                        _logger.LogError(
                            ex,
                            "Error sending reminder for discussion {DiscussionId} ({Days} days)",
                            committee.Id,
                            reminderDays);
                    }
                }
            }

            await unitOfWork.SaveChangesAsync(context.CancellationToken);

            _logger.LogInformation(
                "Completed discussion reminder job. Sent {Count} notifications",
                notificationsSent);
        }
        catch (Exception ex)
        {
            _logger.LogError(ex, "Error executing discussion reminder job");
            throw;
        }
    }

    private async Task<List<(Guid UserId, UserType UserType)>> GetRecipientsAsync(
        Domain.Projects.Entities.GraduationProject project,
        Domain.Projects.Entities.DiscussionCommittee committee,
        IUserRepository userRepository,
        ITeamRepository teamRepository,
        CancellationToken cancellationToken)
    {
        var recipients = new List<(Guid UserId, UserType UserType)>();

        // Add committee members (chairperson and members)
        var committeeStaffIds = new List<Guid> { committee.ChairpersonId };
        committeeStaffIds.AddRange(committee.MemberIds ?? Enumerable.Empty<Guid>());

        foreach (var staffId in committeeStaffIds.Distinct())
        {
            var staffUser = await userRepository.GetByStaffIdAsync(staffId, cancellationToken);
            if (staffUser != null)
            {
                recipients.Add((staffUser.Id, UserType.Staff));
            }
        }

        // Add project team members (students)
        if (project.TeamId.HasValue)
        {
            var team = await teamRepository.GetByIdWithDetailsAsync(project.TeamId.Value, cancellationToken);
            if (team != null)
            {
                foreach (var member in team.Members)
                {
                    var studentUser = await userRepository.GetByStudentIdAsync(member.StudentId, cancellationToken);
                    if (studentUser != null)
                    {
                        recipients.Add((studentUser.Id, UserType.Student));
                    }
                }
            }
        }
        else if (project.StudentId.HasValue)
        {
            var studentUser = await userRepository.GetByStudentIdAsync(project.StudentId.Value, cancellationToken);
            if (studentUser != null)
            {
                recipients.Add((studentUser.Id, UserType.Student));
            }
        }

        return recipients;
    }

    private static (string title, string message) GetReminderContent(
        string projectTitle,
        DateTimeOffset scheduledDate,
        int daysUntil)
    {
        // Use ISO 8601 format (O) so Frontend can convert to user's local timezone
        // Format: "2024-01-15T14:30:00+03:00"
        var dateStr = scheduledDate.ToString("O");
        
        var title = daysUntil switch
        {
            7 => "⏰ تذكير: مناقشة بعد 7 أيام",
            3 => "⏰ تذكير: مناقشة بعد 3 أيام",
            1 => "⏰ تذكير: مناقشة غداً",
            0 => "⏰ تذكير: مناقشة اليوم",
            _ => $"⏰ تذكير: مناقشة بعد {daysUntil} أيام"
        };

        var message = daysUntil switch
        {
            7 => $"تذكير: موعد مناقشة مشروع '{projectTitle}' بعد 7 أيام في {dateStr}. يرجى التحضير.",
            3 => $"تذكير: موعد مناقشة مشروع '{projectTitle}' بعد 3 أيام في {dateStr}. يرجى التحضير.",
            1 => $"تذكير: موعد مناقشة مشروع '{projectTitle}' غداً في {dateStr}. يرجى التحضير.",
            0 => $"تذكير: موعد مناقشة مشروع '{projectTitle}' اليوم في {dateStr}. يرجى التحضير.",
            _ => $"تذكير: موعد مناقشة مشروع '{projectTitle}' بعد {daysUntil} أيام في {dateStr}. يرجى التحضير."
        };

        return (title, message);
    }
}

