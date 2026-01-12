namespace Sila.Application.Features.Projects.GraduationProjects.Dtos;

public class GraduationProjectDto
{
    public Guid Id { get; set; }
    public string Title { get; set; } = string.Empty;
    public string Description { get; set; } = string.Empty;
    public string Status { get; set; } = string.Empty;
    public Guid StudentId { get; set; }
    public string? StudentName { get; set; }
    public string? DepartmentName { get; set; }
    public Guid? TeamId { get; set; }
    public Guid? ProjectProposalId { get; set; }
    public DateTimeOffset CreatedDate { get; set; }
    public DateTimeOffset? SubmissionDate { get; set; }
    public DateTimeOffset? StartedDate { get; set; }
    public List<SupervisorDto> Supervisors { get; set; } = new();
    public List<DiscussionCommitteeDto> DiscussionCommittees { get; set; } = new();
}

public class SupervisorDto
{
    public Guid Id { get; set; }
    public Guid StaffId { get; set; }
    public string? StaffName { get; set; }
    public string Role { get; set; } = string.Empty;
    public DateTimeOffset AssignedDate { get; set; }
}

public class DiscussionCommitteeDto
{
    public Guid Id { get; set; }
    public Guid ChairpersonId { get; set; }
    public string? ChairpersonName { get; set; }
    public List<string> MemberIds { get; set; } = new();
    public List<string>? MemberNames { get; set; }
    public DateTimeOffset? ScheduledDate { get; set; }
    public string Status { get; set; } = string.Empty;
    public Guid? RoomId { get; set; }
    public string? RoomName { get; set; }
    public Guid? ProposedBy { get; set; }
    public string? ProposedByName { get; set; }
    public Guid? ApprovedBy { get; set; }
    public string? ApprovedByName { get; set; }
    public DateTimeOffset? ApprovedAt { get; set; }
    public string? CancellationReason { get; set; }
    public Guid? ChangedBy { get; set; }
    public string? ChangedByName { get; set; }
    public DateTimeOffset? ChangedAt { get; set; }
}

