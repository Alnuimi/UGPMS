using MediatR;
using Microsoft.Extensions.Logging;
using Sila.Domain.Academic.Repositories;
using Sila.Domain.Common;
using Sila.Domain.Projects.Repositories;
using Sila.Domain.Projects.ValueObjects;
using Sila.Domain.SharedKernel;

namespace Sila.Application.Features.Projects.GraduationProjects.Commands.ArchiveProject;

internal sealed class ArchiveProjectCommandHandler : IRequestHandler<ArchiveProjectCommand, Result<Unit>>
{
    private readonly IGraduationProjectRepository _projectRepository;
    private readonly ITeamRepository _teamRepository;
    private readonly IUniversityStaffRepository _staffRepository;
    private readonly IStudentRepository _studentRepository;
    private readonly IUnitOfWork _unitOfWork;
    private readonly ILogger<ArchiveProjectCommandHandler> _logger;

    public ArchiveProjectCommandHandler(
        IGraduationProjectRepository projectRepository,
        ITeamRepository teamRepository,
        IUniversityStaffRepository staffRepository,
        IStudentRepository studentRepository,
        IUnitOfWork unitOfWork,
        ILogger<ArchiveProjectCommandHandler> logger)
    {
        _projectRepository = projectRepository;
        _teamRepository = teamRepository;
        _staffRepository = staffRepository;
        _studentRepository = studentRepository;
        _unitOfWork = unitOfWork;
        _logger = logger;
    }

    public async Task<Result<Unit>> Handle(ArchiveProjectCommand request, CancellationToken cancellationToken)
    {
        // Get project
        var project = await _projectRepository.GetByIdAsync(request.ProjectId, cancellationToken);
        
        if (project == null)
        {
            return Result.Failure<Unit>(Error.NotFound(
                "GraduationProject.NotFound",
                $"Project with ID {request.ProjectId} not found.",
                "The specified graduation project does not exist in the system."
            ));
        }

        // Verify project is not already archived
        if (project.Status == ProjectStatus.Archived)
        {
            return Result.Failure<Unit>(Error.BusinessRule(
                "GraduationProject.AlreadyArchived",
                "Project is already archived.",
                "The project has already been archived."
            ));
        }

        // Get department head
        var departmentHead = await _staffRepository.GetByIdAsync(request.DepartmentHeadStaffId, cancellationToken);
        if (departmentHead == null)
        {
            return Result.Failure<Unit>(Error.NotFound(
                "UniversityStaff.NotFound",
                $"Department head with ID {request.DepartmentHeadStaffId} not found.",
                "The specified department head does not exist in the system."
            ));
        }

        // Verify project belongs to the department head's department
        if (!project.TeamId.HasValue)
        {
            return Result.Failure<Unit>(Error.BusinessRule(
                "GraduationProject.NoTeam",
                "Project does not have an associated team.",
                "Only projects with teams can be archived."
            ));
        }

        var team = await _teamRepository.GetByIdAsync(project.TeamId.Value, cancellationToken);
        if (team == null)
        {
            return Result.Failure<Unit>(Error.NotFound(
                "Team.NotFound",
                $"Team with ID {project.TeamId.Value} not found.",
                "The team associated with this project does not exist in the system."
            ));
        }

        // Check if any team member belongs to the department head's department
        var teamMemberStudentIds = team.Members.Select(m => m.StudentId).ToList();
        var studentDepartmentIds = await _studentRepository.GetStudentDepartmentIdsByIdsAsync(teamMemberStudentIds, cancellationToken);
        
        // Check if all team members belong to the same department as the department head
        var allMembersInSameDept = studentDepartmentIds.Values.All(deptId => deptId == departmentHead.DepartmentId);
        if (!allMembersInSameDept)
        {
            return Result.Failure<Unit>(Error.Forbidden(
                "GraduationProject.Archive.AccessDenied",
                "Project does not belong to the department head's department.",
                "Only projects from your department can be archived."
            ));
        }

        // Archive the project
        project.ArchiveForDepartment();
        _projectRepository.Update(project);
        await _unitOfWork.SaveChangesAsync(cancellationToken);

        _logger.LogInformation("Project {ProjectId} archived by department head {DepartmentHeadStaffId}", 
            request.ProjectId, request.DepartmentHeadStaffId);

        return Result.Success(Unit.Value);
    }
}

