using MediatR;
using Sila.Domain.SharedKernel;

namespace Sila.Application.Features.Projects.GraduationProjects.Commands.CreateGraduationProject;

public class CreateGraduationProjectCommand : IRequest<Result<Guid>>
{
    public string Title { get; set; } = string.Empty;
    public string Description { get; set; } = string.Empty;
    public Guid? TeamId { get; set; }
    public Guid? StudentId { get; set; } // Deprecated - use TeamId instead
    public Guid? ProjectProposalId { get; set; }
}

