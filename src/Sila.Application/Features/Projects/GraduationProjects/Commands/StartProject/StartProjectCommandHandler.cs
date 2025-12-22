using MediatR;
using Sila.Domain.Common;
using Sila.Domain.Common.Repositories;
using Sila.Domain.Projects.Repositories;
using Sila.Domain.SharedKernel;

namespace Sila.Application.Features.Projects.GraduationProjects.Commands.StartProject;

internal sealed class StartProjectCommandHandler : IRequestHandler<StartProjectCommand, Result<Unit>>
{
    private readonly IGraduationProjectRepository _projectRepository;
    private readonly IProjectProposalRepository _proposalRepository;
    private readonly ITeamRepository _teamRepository;
    private readonly INotificationRepository _notificationRepository;
    private readonly IUnitOfWork _unitOfWork;

    public StartProjectCommandHandler(
        IGraduationProjectRepository projectRepository,
        IProjectProposalRepository proposalRepository,
        ITeamRepository teamRepository,
        INotificationRepository notificationRepository,
        IUnitOfWork unitOfWork)
    {
        _projectRepository = projectRepository;
        _proposalRepository = proposalRepository;
        _teamRepository = teamRepository;
        _notificationRepository = notificationRepository;
        _unitOfWork = unitOfWork;
    }

    public async Task<Result<Unit>> Handle(StartProjectCommand request, CancellationToken cancellationToken)
    {
        var project = await _projectRepository.GetByIdAsync(request.ProjectId, cancellationToken);
        if (project == null)
        {
            return Result.Failure<Unit>(Error.NotFound(
                "GraduationProject.NotFound",
                $"Project with ID {request.ProjectId} not found.",
                "The specified graduation project does not exist in the system."
            ));
        }

        // Check if proposal is approved (by both department head and supervisor)
        if (project.ProjectProposalId.HasValue)
        {
            var proposal = await _proposalRepository.GetByIdAsync(project.ProjectProposalId.Value, cancellationToken);
            if (proposal == null || proposal.Status != Domain.Projects.ValueObjects.ProposalStatus.Approved)
            {
                return Result.Failure<Unit>(Error.Validation(
                    "Proposal.NotApproved",
                    "Proposal must be approved by both department head and supervisor before starting the project.",
                    "The proposal must be approved by department head and supervisor first."
                ));
            }
        }

        // Check if project status allows starting
        if (project.Status != Domain.Projects.ValueObjects.ProjectStatus.Approved)
        {
            return Result.Failure<Unit>(Error.Validation(
                "GraduationProject.NotApproved",
                $"Project with ID {request.ProjectId} must be approved before starting.",
                "The project must be approved by department head and supervisor before starting."
            ));
        }

        // Check if supervisor is approved
        if (!project.Supervisors.Any())
        {
            return Result.Failure<Unit>(Error.Validation(
                "GraduationProject.NoSupervisor",
                $"Project with ID {request.ProjectId} must have an approved supervisor.",
                "The project must have an approved supervisor before starting."
            ));
        }

        // Start project
        project.Start();
        _projectRepository.Update(project);

        // Notify team members
        if (project.TeamId.HasValue)
        {
            var team = await _teamRepository.GetByIdAsync(project.TeamId.Value, cancellationToken);
            if (team != null)
            {
                foreach (var member in team.Members)
                {
                    var notification = Domain.Common.Entities.Notification.Create(
                        member.StudentId,
                        Domain.Common.ValueObjects.UserType.Student,
                        "بدء العمل على المشروع",
                        $"تمت الموافقة النهائية على مشروع '{project.Title.Value}' ويمكنكم الآن البدء في العمل.",
                        Domain.Common.ValueObjects.NotificationType.ProjectStarted,
                        project.Id,
                        "GraduationProject"
                    );
                    await _notificationRepository.AddAsync(notification, cancellationToken);
                }
            }
        }

        await _unitOfWork.SaveChangesAsync(cancellationToken);

        return Result.Success(Unit.Value);
    }
}
