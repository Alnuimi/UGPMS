using MediatR;
using Sila.Domain.Academic.Repositories;
using Sila.Domain.Common;
using Sila.Domain.Projects.Repositories;
using Sila.Domain.SharedKernel;

namespace Sila.Application.Features.Projects.GraduationProjects.Commands.ProposeSupervisor;

internal sealed class ProposeSupervisorCommandHandler
    : IRequestHandler<ProposeSupervisorCommand, Result<Unit>>
{
    private readonly IGraduationProjectRepository _projectRepository;
    private readonly IUnitOfWork _unitOfWork;
    private readonly IUniversityStaffRepository _staffRepository;
    private readonly ITeamRepository _teamRepository;
    private readonly IStudentRepository _studentRepository;

    public ProposeSupervisorCommandHandler(
        IGraduationProjectRepository projectRepository,
        IUnitOfWork unitOfWork,
        IUniversityStaffRepository staffRepository,
        ITeamRepository teamRepository,
        IStudentRepository studentRepository)
    {
        _projectRepository = projectRepository;
        _unitOfWork = unitOfWork;
        _staffRepository = staffRepository;
        _teamRepository = teamRepository;
        _studentRepository = studentRepository;
    }
    public async Task<Result<Unit>> Handle(ProposeSupervisorCommand request, CancellationToken cancellationToken)
    {
        var project = await _projectRepository.GetByIdWithDetailsAsync(request.ProjectId, cancellationToken);
        if (project == null)
        {
            return Result.Failure<Unit>(Error.NotFound(
                "GraduationProject.NotFound",
                $"Project with ID {request.ProjectId} not found.",
                "The specified graduation project does not exist in the system."
            ));
        }
        
        if (project.Status != Domain.Projects.ValueObjects.ProjectStatus.Draft && 
            project.Status != Domain.Projects.ValueObjects.ProjectStatus.Submitted
            && (project.Supervisors.Count != 0))
        {
            return Result.Failure<Unit>(Error.Validation(
                "GraduationProject.InvalidStatus",
                $"Cannot propose supervisor for project with status {project.Supervisors.Count} {project.Status.Value}",
                "Supervisor can only be proposed for projects in Draft or Submitted status."
            ));
        }
        
        try{
        var newSupervisor = Domain.Projects.Entities.Supervisor.Create(
            request.SupervisorStaffId,
            project.Id,
            Domain.Projects.Entities.SupervisorRole.Primary
        );
        
        project.AddSupervisor(newSupervisor);
        await _projectRepository.AddSupervisorAsync(newSupervisor, cancellationToken);
        
        await _unitOfWork.SaveChangesAsync(cancellationToken);
        return Result.Success(Unit.Value);
        }
        catch(ArgumentException ex)
        {
            return Result.Failure<Unit>(Error.Validation(
                "ProposeSupervisor.InvalidInput",
                ex.Message,
                "Please provide valid supervisor details."
            ));
        }
        catch(InvalidOperationException ex)
        {
             return Result.Failure<Unit>(Error.Validation(
                "ProposeSupervisor.AlreadyExists",
                
                "A supervisor already exists for this project",
                ex.Message
            ));   
        }
        // catch(Exception ex)
        // {
        //   throw ex
        // }
    }
}