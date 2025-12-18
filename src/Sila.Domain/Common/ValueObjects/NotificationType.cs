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
    public static readonly NotificationType StatusChange = new(nameof(StatusChange));
    public static readonly NotificationType Evaluation = new(nameof(Evaluation));
    public static readonly NotificationType General = new(nameof(General));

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
            "statuschange" => StatusChange,
            "evaluation" => Evaluation,
            "general" => General,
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

