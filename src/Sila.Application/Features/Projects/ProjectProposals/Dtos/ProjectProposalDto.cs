namespace Sila.Application.Features.Projects.ProjectProposals.Dtos;

public class ProjectProposalDto
{
    public Guid Id { get; set; }
    public string Title { get; set; } = string.Empty;
    public string Description { get; set; } = string.Empty;
    public string ProposalType { get; set; } = string.Empty;
    public string Status { get; set; } = string.Empty;
    public Guid? ProposedBy { get; set; }
    public string? ProposedByName { get; set; }
    public Guid? ProposedByStaff { get; set; }
    public string? ProposedByStaffName { get; set; }
    public Guid? AssignedTeamId { get; set; }
    public DateTimeOffset CreatedDate { get; set; }
}

