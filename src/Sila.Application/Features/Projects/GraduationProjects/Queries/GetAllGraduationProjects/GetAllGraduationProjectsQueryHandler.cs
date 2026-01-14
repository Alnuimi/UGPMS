using MediatR;
using Sila.Application.Features.Projects.GraduationProjects.Dtos;
using Sila.Domain.Academic.Repositories;
using Sila.Domain.Projects.Repositories;
using Sila.Domain.SharedKernel;

namespace Sila.Application.Features.Projects.GraduationProjects.Queries.GetAllGraduationProjects;

internal sealed class GetAllGraduationProjectsQueryHandler : IRequestHandler<GetAllGraduationProjectsQuery, Result<List<GraduationProjectDto>>>
{
    private readonly IGraduationProjectRepository _projectRepository;
    private readonly IStudentRepository _studentRepository;
    private readonly IUniversityStaffRepository _staffRepository;
    private readonly IRoomRepository _roomRepository;

    public GetAllGraduationProjectsQueryHandler(
        IGraduationProjectRepository projectRepository,
        IStudentRepository studentRepository,
        IUniversityStaffRepository staffRepository,
        IRoomRepository roomRepository)
    {
        _projectRepository = projectRepository;
        _studentRepository = studentRepository;
        _staffRepository = staffRepository;
        _roomRepository = roomRepository;
    }

    public async Task<Result<List<GraduationProjectDto>>> Handle(GetAllGraduationProjectsQuery request, CancellationToken cancellationToken)
    {
        var allProjects = await _projectRepository.GetAllAsync(cancellationToken);
        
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

        // Get all unique staff IDs from supervisors and discussion committees
        var supervisorStaffIds = projects
            .SelectMany(p => p.Supervisors ?? Enumerable.Empty<Domain.Projects.Entities.Supervisor>())
            .Select(s => s.StaffId)
            .Distinct()
            .ToList();

        var committeeStaffIds = projects
            .SelectMany(p => p.DiscussionCommittees ?? Enumerable.Empty<Domain.Projects.Entities.DiscussionCommittee>())
            .SelectMany(c => new[] { c.ChairpersonId }
                .Concat(c.MemberIds ?? Enumerable.Empty<Guid>())
                .Concat(c.ProposedBy.HasValue ? new[] { c.ProposedBy.Value } : Enumerable.Empty<Guid>())
                .Concat(c.ApprovedBy.HasValue ? new[] { c.ApprovedBy.Value } : Enumerable.Empty<Guid>())
                .Concat(c.ChangedBy.HasValue ? new[] { c.ChangedBy.Value } : Enumerable.Empty<Guid>()))
            .Distinct()
            .ToList();

        var allStaffIds = supervisorStaffIds.Concat(committeeStaffIds).Distinct().ToList();

        // Get staff names in a single query
        var staffNames = allStaffIds.Any()
            ? await _staffRepository.GetStaffNamesByIdsAsync(allStaffIds, cancellationToken)
            : new Dictionary<Guid, string>();

        // Get all unique room IDs from discussion committees
        var roomIds = projects
            .SelectMany(p => p.DiscussionCommittees ?? Enumerable.Empty<Domain.Projects.Entities.DiscussionCommittee>())
            .Where(c => c.RoomId.HasValue)
            .Select(c => c.RoomId!.Value)
            .Distinct()
            .ToList();

        // Get room names in a single query
        var roomNames = roomIds.Any()
            ? await _roomRepository.GetRoomNamesByIdsAsync(roomIds, cancellationToken)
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
                ChairpersonName = staffNames.TryGetValue(c.ChairpersonId, out var chName) ? chName : null,
                MemberIds = c.MemberIds?.Select(m => m.ToString()).ToList() ?? new List<string>(),
                MemberNames = c.MemberIds?.Select(m => staffNames.TryGetValue(m, out var mName) ? mName : null).Where(n => n != null).ToList()!,
                ScheduledDate = c.ScheduledDate,
                Status = c.Status.Value,
                RoomId = c.RoomId,
                RoomName = c.RoomId.HasValue && roomNames.TryGetValue(c.RoomId.Value, out var rName) ? rName : null,
                ProposedBy = c.ProposedBy,
                ProposedByName = c.ProposedBy.HasValue && staffNames.TryGetValue(c.ProposedBy.Value, out var pName) ? pName : null,
                ApprovedBy = c.ApprovedBy,
                ApprovedByName = c.ApprovedBy.HasValue && staffNames.TryGetValue(c.ApprovedBy.Value, out var aName) ? aName : null,
                ApprovedAt = c.ApprovedAt,
                CancellationReason = c.CancellationReason,
                ChangedBy = c.ChangedBy,
                ChangedByName = c.ChangedBy.HasValue && staffNames.TryGetValue(c.ChangedBy.Value, out var cName) ? cName : null,
                ChangedAt = c.ChangedAt
            }).ToList() ?? new List<DiscussionCommitteeDto>()
        }).ToList();

        return Result.Success(result);
    }
}

