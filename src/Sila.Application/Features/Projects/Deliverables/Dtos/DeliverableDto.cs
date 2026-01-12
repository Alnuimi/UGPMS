namespace Sila.Application.Features.Projects.Deliverables.Dtos;

public class DeliverableDto
{
    public Guid Id { get; set; }
    public Guid ProjectId { get; set; }
    public string Title { get; set; } = string.Empty;
    public string Description { get; set; } = string.Empty;
    public string Type { get; set; } = string.Empty;
    public string FileLink { get; set; } = string.Empty;
    public DateTimeOffset SubmittedDate { get; set; }
    public List<DeliverableEvaluationDto> Evaluations { get; set; } = new();
}

public class DeliverableEvaluationDto
{
    public Guid Id { get; set; }
    public Guid DeliverableId { get; set; }
    public Guid EvaluatedBy { get; set; }
    public string? EvaluatedByName { get; set; }
    public string Status { get; set; } = string.Empty;
    public decimal? Score { get; set; }
    public string Comments { get; set; } = string.Empty;
    public DateTimeOffset EvaluationDate { get; set; }
}

