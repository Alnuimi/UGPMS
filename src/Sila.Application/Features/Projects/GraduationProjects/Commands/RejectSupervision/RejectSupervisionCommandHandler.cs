using MediatR;
using Microsoft.Extensions.Logging;
using Sila.Domain.Academic.Repositories;
using Sila.Domain.Common;
using Sila.Domain.Common.Repositories;
using Sila.Domain.Projects.Repositories;
using Sila.Domain.Projects.ValueObjects;
using Sila.Domain.SharedKernel;

namespace Sila.Application.Features.Projects.GraduationProjects.Commands.RejectSupervision;

internal sealed class RejectSupervisionCommandHandler : IRequestHandler<RejectSupervisionCommand, Result<Unit>>
{
    private readonly IGraduationProjectRepository _projectRepository;
    private readonly IProjectProposalRepository _proposalRepository;
    private readonly ITeamRepository _teamRepository;
    private readonly IStudentRepository _studentRepository;
    private readonly IDepartmentRepository _departmentRepository;
    private readonly INotificationRepository _notificationRepository;
    private readonly IUnitOfWork _unitOfWork;
    private readonly ILogger<RejectSupervisionCommandHandler> _logger;

    public RejectSupervisionCommandHandler(
        IGraduationProjectRepository projectRepository,
        IProjectProposalRepository proposalRepository,
        ITeamRepository teamRepository,
        IStudentRepository studentRepository,
        IDepartmentRepository departmentRepository,
        INotificationRepository notificationRepository,
        IUnitOfWork unitOfWork,
        ILogger<RejectSupervisionCommandHandler> logger)
    {
        _projectRepository = projectRepository;
        _proposalRepository = proposalRepository;
        _teamRepository = teamRepository;
        _studentRepository = studentRepository;
        _departmentRepository = departmentRepository;
        _notificationRepository = notificationRepository;
        _unitOfWork = unitOfWork;
        _logger = logger;
    }

    public async Task<Result<Unit>> Handle(RejectSupervisionCommand request, CancellationToken cancellationToken)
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

        // Check if supervisor is proposed
        var supervisor = project.Supervisors.FirstOrDefault(s => s.StaffId == request.SupervisorStaffId);
        if (supervisor == null)
        {
            return Result.Failure<Unit>(Error.NotFound(
                "Supervisor.NotProposed",
                $"Supervisor with ID {request.SupervisorStaffId} is not proposed for this project.",
                "The supervisor must be proposed first before rejection."
            ));
        }

        // استخدام Domain Method
        project.RejectSupervisor(request.SupervisorStaffId);
       
        // Project متتبع بالفعل من GetByIdWithDetailsAsync، EF Core سيكتشف التغييرات تلقائياً
        // إزالة Child Entity مباشرة
        _projectRepository.RemoveSupervisor(supervisor);

        // Update Proposal Status if it was Approved (rollback to DepartmentHeadApproved)
        if (project.ProjectProposalId.HasValue)
        {
            var proposal = await _proposalRepository.GetByIdAsync(project.ProjectProposalId.Value, cancellationToken);
            if (proposal != null && proposal.Status == Domain.Projects.ValueObjects.ProposalStatus.Approved)
            {
                // Rollback to DepartmentHeadApproved (pending new supervisor)
                proposal.RollbackToDepartmentHeadApproved();
                _proposalRepository.Update(proposal);

                // Notify team members about rejection and need for new supervisor
                // if (proposal.AssignedTeamId.HasValue)
                // {
                //     var proposalTeam = await _teamRepository.GetByIdAsync(proposal.AssignedTeamId.Value, cancellationToken);
                //     if (proposalTeam != null)
                //     {
                //         foreach (var member in proposalTeam.Members)
                //         {
                //             _logger.LogWarning("Reject supervisor and send notification to memeber {Id} ", member.Id);
                //             var notification = Domain.Common.Entities.Notification.Create(
                //                 member.StudentId,
                //                 Domain.Common.ValueObjects.UserType.Student,
                //                 "رفض المشرف للإشراف",
                //                 $"تم رفض الإشراف على مشروع '{proposal.Title}'. يرجى اقتراح مشرف جديد.",
                //                 Domain.Common.ValueObjects.NotificationType.SupervisionRejected,
                //                 proposal.Id,
                //                 "ProjectProposal"
                //             );
                //             await _notificationRepository.AddAsync(notification, cancellationToken);
                //         }
                //     }
                // }
            }
        }

        // Notify department head
        // if (project.TeamId.HasValue)
        // {
        //     var team = await _teamRepository.GetByIdAsync(project.TeamId.Value, cancellationToken);
        //     if (team != null && team.LeaderId.HasValue)
        //     {
        //         var student = await _studentRepository.GetByIdAsync(team.LeaderId.Value, cancellationToken);
        //         if (student != null)
        //         {
        //             var department = await _departmentRepository.GetByIdAsync(student.DepartmentId, cancellationToken);
        //             if (department?.HeadId.HasValue == true)
        //             {
        //                 _logger.LogWarning("Reject supervisor and send notification to head {Id} ",department?.HeadId);
        //                 var rejectionMessage = string.IsNullOrWhiteSpace(request.Reason)
        //                     ? $"رفض المشرف الإشراف على مشروع '{project.Title.Value}'. يرجى اقتراح مشرف جديد."
        //                     : $"رفض المشرف الإشراف على مشروع '{project.Title.Value}'. السبب: {request.Reason}. يرجى اقتراح مشرف جديد.";
        //
        //                 var notification = Domain.Common.Entities.Notification.Create(
        //                     department.HeadId.Value,
        //                     Domain.Common.ValueObjects.UserType.Staff,
        //                     "رفض المشرف للإشراف",
        //                     rejectionMessage,
        //                     Domain.Common.ValueObjects.NotificationType.SupervisionRejected,
        //                     project.Id,
        //                     "GraduationProject"
        //                 );
        //                 await _notificationRepository.AddAsync(notification, cancellationToken);
        //             }
        //         }
        //     }
        // }

        await _unitOfWork.SaveChangesAsync(cancellationToken);

        return Result.Success(Unit.Value);
    }
}
