using Sila.Domain.SharedKernel;

namespace Sila.Domain.Projects.ValueObjects;

/// <summary>
/// Value object representing project status
/// </summary>
public class ProjectStatus : ValueObject
{
    public static readonly ProjectStatus Draft = new(nameof(Draft)); //مسودة (قبل التقديم)
    public static readonly ProjectStatus Submitted = new(nameof(Submitted)); //تم التقديم (بعد تقديم الفكرة لرئيس القسم)
    public static readonly ProjectStatus UnderReview = new(nameof(UnderReview)); //قيد المراجعة (رئيس القسم يفحص الفكرة)
    public static readonly ProjectStatus Approved = new(nameof(Approved));//مقبول (بعد موافقة رئيس القسم والمشرف)
    public static readonly ProjectStatus Rejected = new(nameof(Rejected)); //مرفوض (من قبل رئيس القسم أو المشرف)
    public static readonly ProjectStatus InProgress = new(nameof(InProgress)); //قيد التنفيذ (بعد الموافقة النهائية)
    public static readonly ProjectStatus ScheduledForDiscussion = new(nameof(ScheduledForDiscussion)); // مجدول للمناقشة
    public static readonly ProjectStatus Defended = new(nameof(Defended)); //تمت المناقشة
    public static readonly ProjectStatus Completed = new(nameof(Completed)); // مكتمل
    public static readonly ProjectStatus Archived = new(nameof(Archived)); // مؤرشف

    public string Value { get; private set; }

    private ProjectStatus(string value)
    {
        Value = value;
    }

    public static ProjectStatus FromString(string value)
    {
        return value.ToLowerInvariant() switch
        {
            "draft" => Draft,
            "submitted" => Submitted,
            "underreview" => UnderReview,
            "approved" => Approved,
            "rejected" => Rejected,
            "inprogress" => InProgress,
            "scheduledfordiscussion" => ScheduledForDiscussion,
            "defended" => Defended,
            "completed" => Completed,
            "archived" => Archived,
            _ => throw new ArgumentException($"Invalid project status: {value}", nameof(value))
        };
    }

    public static bool IsValid(string value)
    {
        return value.ToLowerInvariant() is "draft" or "submitted" or "underreview" or 
               "approved" or "rejected" or "inprogress" or "scheduledfordiscussion" or "defended" or "completed" or "archived";
    }

    /// <summary>
    /// Check if a status transition is valid
    /// </summary>
    public bool CanTransitionTo(ProjectStatus newStatus)
    {
        return Value switch
        {
            "Draft" => newStatus.Value is "Submitted" or "UnderReview" or "Draft",
            "Submitted" => newStatus.Value is "UnderReview" or "Rejected" or "Submitted",
            "UnderReview" => newStatus.Value is "Approved" or "Rejected" or "UnderReview",
            "Approved" => newStatus.Value is "InProgress" or "Approved",
            "Rejected" => newStatus.Value is "Draft" or "Rejected",
            "InProgress" => newStatus.Value is "ScheduledForDiscussion" or "Defended" or "InProgress",
            "ScheduledForDiscussion" => newStatus.Value is "Defended" or "InProgress" or "ScheduledForDiscussion",
            "Defended" => newStatus.Value is "Completed" or "Defended",
            "Completed" => newStatus.Value is "Archived" or "Completed",
            "Archived" => newStatus.Value == "Archived",
            _ => false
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

