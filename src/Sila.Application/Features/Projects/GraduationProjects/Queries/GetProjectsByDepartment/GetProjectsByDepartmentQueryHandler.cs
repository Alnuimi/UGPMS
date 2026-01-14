using System;
using MediatR;
using Sila.Application.Features.Projects.GraduationProjects.Dtos;
using Sila.Domain.Academic.Repositories;
using Sila.Domain.Projects.Repositories;
using Sila.Domain.SharedKernel;

namespace Sila.Application.Features.Projects.GraduationProjects.Queries.GetProjectsByDepartment;

internal sealed class GetProjectsByDepartmentQueryHandler : IRequestHandler<GetProjectsByDepartmentQuery, Result<List<GraduationProjectDto>>>
{
    private readonly IGraduationProjectRepository _projectRepository;
    private readonly IStudentRepository _studentRepository;
    private readonly IUniversityStaffRepository _staffRepository;

    

    public GetProjectsByDepartmentQueryHandler(
        IGraduationProjectRepository projectRepository,
        IStudentRepository studentRepository,
        IUniversityStaffRepository staffRepository)
    {
        _projectRepository = projectRepository;
        _studentRepository = studentRepository;
        _staffRepository = staffRepository;
    }

    public async Task<Result<List<GraduationProjectDto>>> Handle(GetProjectsByDepartmentQuery request, CancellationToken cancellationToken)
    {
         var allProjects = await _projectRepository.GetByDepartmentAsync(request.DepartmentId,cancellationToken);
         
         // Exclude archived projects from active projects list
         var projects = allProjects
             .Where(p => p.Status != Domain.Projects.ValueObjects.ProjectStatus.Archived)
             .ToList();
        
        // Get all unique student IDs from projects
        var studentIds = projects
            .Where(p => p.StudentId.HasValue)
            .Select(p => p.StudentId!.Value)
            .Distinct()
            .ToList();

        // Get student names in a single query
        var studentNames = studentIds.Any()
            ? await _studentRepository.GetStudentNamesByIdsAsync(studentIds, cancellationToken)
            : new Dictionary<Guid, string>();

        // Get all unique staff IDs from supervisors
        var staffIds = projects
            .SelectMany(p => p.Supervisors ?? Enumerable.Empty<Domain.Projects.Entities.Supervisor>())
            .Select(s => s.StaffId)
            .Distinct()
            .ToList();

        // Get staff names in a single query
        var staffNames = staffIds.Any()
            ? await _staffRepository.GetStaffNamesByIdsAsync(staffIds, cancellationToken)
            : new Dictionary<Guid, string>();
        
        var result = projects.Select(p => new GraduationProjectDto
        {
            Id = p.Id,
            Title = p.Title.Value,
            Description = p.Description,
            Status = p.Status.Value,
            StudentId = p.StudentId ?? Guid.Empty,
            StudentName = p.StudentId.HasValue && studentNames.TryGetValue(p.StudentId.Value, out var name) ? name : null,
            TeamId = p.TeamId,
            ProjectProposalId = p.ProjectProposalId,
            CreatedDate = p.CreatedDate,
            SubmissionDate = p.SubmissionDate,
            StartedDate = p.StartedDate,
            Supervisors = p.Supervisors?.Select(s => new SupervisorDto
            {
                Id = s.Id,
                StaffId = s.StaffId,
                StaffName = staffNames.TryGetValue(s.StaffId, out var staffName) ? staffName : null,
                Role = s.Role.ToString(),
                AssignedDate = s.AssignedDate
            }).ToList() ?? new List<SupervisorDto>(),
            DiscussionCommittees = p.DiscussionCommittees?.Select(c => new DiscussionCommitteeDto
            {
                Id = c.Id,
                ChairpersonId = c.ChairpersonId,
                MemberIds = c.MemberIds?.Select(m => m.ToString()).ToList() ?? new List<string>(),
                ScheduledDate = c.ScheduledDate
            }).ToList() ?? new List<DiscussionCommitteeDto>()
        }).ToList();

        return Result.Success(result);
    }
}
