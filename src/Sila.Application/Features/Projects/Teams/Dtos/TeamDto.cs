namespace Sila.Application.Features.Projects.Teams.Dtos;

public class TeamDto
{
    public Guid Id { get; set; }
    public Guid? CreatorId { get; set; }
    public Guid? LeaderId { get; set; }
    public string? LeaderName { get; set; }
    public Guid? DepartmentId { get; set; }
    public Guid? ProjectId { get; set; }
    public string? ProjectTitle { get; set; }
    public string JoinLink { get; set; } = string.Empty;
    public string? WhatsAppGroupLink { get; set; }
    public int MaxMembers { get; set; }
    public int CurrentMemberCount { get; set; }
    public List<TeamMemberDto> Members { get; set; } = new();
    public List<TeamJoinRequestDto> JoinRequests { get; set; } = new();
    public List<TeamJoinRequestDto> SentInvitations { get; set; } = new();
    public DateTime CreatedAt { get; set; }
    public DateTime? UpdatedAt { get; set; }
}

public class TeamMemberDto
{
    public Guid Id { get; set; }
    public Guid StudentId { get; set; }
    public string? StudentName { get; set; }
    public string? StudentNumber { get; set; }
    public string Role { get; set; } = string.Empty;
    public DateTime JoinedDate { get; set; }
}

public class TeamJoinRequestDto
{
    public Guid Id { get; set; }
    public Guid StudentId { get; set; }
    public string? StudentName { get; set; }
    public string? StudentNumber { get; set; }
    public string RequestType { get; set; } = string.Empty;
    public string Status { get; set; } = string.Empty;
    public DateTime RequestedDate { get; set; }
    public DateTime? RespondedDate { get; set; }
    public string? ResponseMessage { get; set; }
}

public class TeamInvitationDto
{
    public Guid Id { get; set; }
    public Guid TeamId { get; set; }
    public string? TeamName { get; set; }
    public Guid? LeaderId { get; set; }
    public string? LeaderName { get; set; }
    public int CurrentMemberCount { get; set; }
    public int MaxMembers { get; set; }
    public DateTime RequestedDate { get; set; }
}

