using Sila.Domain.SharedKernel;

namespace Sila.Domain.Common.ValueObjects;

/// <summary>
/// Value object representing notification type
/// </summary>
public class NotificationType : ValueObject
{
    public static readonly NotificationType TeamJoinRequest = new(nameof(TeamJoinRequest));
    public static readonly NotificationType TeamJoinRequestApproved = new(nameof(TeamJoinRequestApproved));
    public static readonly NotificationType TeamJoinRequestRejected = new(nameof(TeamJoinRequestRejected));
    public static readonly NotificationType TeamInvitation = new(nameof(TeamInvitation));
    public static readonly NotificationType TeamInvitationAccepted = new(nameof(TeamInvitationAccepted));
    public static readonly NotificationType TeamInvitationRejected = new(nameof(TeamInvitationRejected));
    public static readonly NotificationType TeamMemberLeft = new(nameof(TeamMemberLeft));
    public static readonly NotificationType TeamLeaderAssigned = new(nameof(TeamLeaderAssigned));
    public static readonly NotificationType TeamLeaderChanged = new(nameof(TeamLeaderChanged));
    public static readonly NotificationType TeamProjectAssigned = new(nameof(TeamProjectAssigned));
    public static readonly NotificationType SupervisionRequest = new(nameof(SupervisionRequest));
    public static readonly NotificationType SupervisionApproved = new(nameof(SupervisionApproved));
    public static readonly NotificationType SupervisionRejected = new(nameof(SupervisionRejected));
    public static readonly NotificationType ProposalSubmitted = new(nameof(ProposalSubmitted));
    public static readonly NotificationType ProposalApproved = new(nameof(ProposalApproved));
    public static readonly NotificationType ProposalRejected = new(nameof(ProposalRejected));
    public static readonly NotificationType SupervisorChanged = new(nameof(SupervisorChanged));
    public static readonly NotificationType ProjectStarted = new(nameof(ProjectStarted));
    public static readonly NotificationType DiscussionScheduled = new(nameof(DiscussionScheduled));
    public static readonly NotificationType StatusChange = new(nameof(StatusChange));
    public static readonly NotificationType Evaluation = new(nameof(Evaluation));
    public static readonly NotificationType General = new(nameof(General));
    public static readonly NotificationType TeamMemberRemoved = new(nameof(TeamMemberRemoved));
    public static readonly NotificationType TeamIncreaseRequest = new(nameof(TeamIncreaseRequest));
    public static readonly NotificationType TeamIncreaseRequestApproved = new(nameof(TeamIncreaseRequestApproved));
    public static readonly NotificationType TeamIncreaseRequestRejected = new(nameof(TeamIncreaseRequestRejected));

    public string Value { get; private set; }

    private NotificationType(string value)
    {
        Value = value;
    }

    public static NotificationType FromString(string value)
    {
        return value.ToLowerInvariant() switch
        {
            "teamjoinrequest" => TeamJoinRequest,
            "teamjoinrequestapproved" => TeamJoinRequestApproved,
            "teamjoinrequestrejected" => TeamJoinRequestRejected,
            "teaminvitation" => TeamInvitation,
            "teaminvitationaccepted" => TeamInvitationAccepted,
            "teaminvitationrejected" => TeamInvitationRejected,
            "teammemberleft" => TeamMemberLeft,
            "teamleaderassigned" => TeamLeaderAssigned,
            "teamleaderchanged" => TeamLeaderChanged,
            "teamprojectassigned" => TeamProjectAssigned,
            "supervisionrequest" => SupervisionRequest,
            "supervisionapproved" => SupervisionApproved,
            "supervisionrejected" => SupervisionRejected,
            "proposalsubmitted" => ProposalSubmitted,
            "proposalapproved" => ProposalApproved,
            "proposalrejected" => ProposalRejected,
            "supervisorchanged" => SupervisorChanged,
            "projectstarted" => ProjectStarted,
            "discussionscheduled" => DiscussionScheduled,
            "statuschange" => StatusChange,
            "evaluation" => Evaluation,
            "general" => General,
            "teammemberremoved" => TeamMemberRemoved,
            "teamincreaserequest" => TeamIncreaseRequest,
            "teamincreaserequestapproved" => TeamIncreaseRequestApproved,
            "teamincreaserequestrejected" => TeamIncreaseRequestRejected,
            _ => throw new ArgumentException($"Invalid notification type: {value}", nameof(value))
        };
    }

    protected override IEnumerable<object?> GetEqualityComponents()
    {
        yield return Value;
    }

    public override string ToString()
    {
        return Value;
    }
}

