using MediatR;
using Sila.Domain.Academic.Repositories;
using Sila.Domain.Projects.Repositories;
using Sila.Domain.SharedKernel;

namespace Sila.Application.Features.Projects.GraduationProjects.Queries.GetPendingDiscussions;

internal sealed class GetPendingDiscussionsQueryHandler : IRequestHandler<GetPendingDiscussionsQuery, Result<List<PendingDiscussionDto>>>
{
    private readonly IGraduationProjectRepository _projectRepository;
    private readonly IUniversityStaffRepository _staffRepository;
    private readonly IRoomRepository _roomRepository;
    private readonly ITeamRepository _teamRepository;
    private readonly IStudentRepository _studentRepository;

    public GetPendingDiscussionsQueryHandler(
        IGraduationProjectRepository projectRepository,
        IUniversityStaffRepository staffRepository,
        IRoomRepository roomRepository,
        ITeamRepository teamRepository,
        IStudentRepository studentRepository)
    {
        _projectRepository = projectRepository;
        _staffRepository = staffRepository;
        _roomRepository = roomRepository;
        _teamRepository = teamRepository;
        _studentRepository = studentRepository;
    }

    public async Task<Result<List<PendingDiscussionDto>>> Handle(GetPendingDiscussionsQuery request, CancellationToken cancellationToken)
    {
        var allProjects = await _projectRepository.GetAllAsync(cancellationToken);
        var pendingDiscussions = new List<PendingDiscussionDto>();

        foreach (var project in allProjects)
        {
            // Filter by department if specified
            if (request.DepartmentId.HasValue)
            {
                // Get project's department (through team or student)
                var projectDepartmentId = await GetProjectDepartmentId(project, cancellationToken);
                if (!projectDepartmentId.HasValue || projectDepartmentId.Value != request.DepartmentId.Value)
                    continue;
            }

            foreach (var committee in project.DiscussionCommittees)
            {
                // Only get pending review discussions
                if (committee.Status.Value == "PendingDepartmentReview")
                {
                    var dto = new PendingDiscussionDto
                    {
                        ProjectId = project.Id,
                        ProjectTitle = project.Title.Value,
                        DiscussionId = committee.Id,
                        ScheduledDate = committee.ScheduledDate!.Value,
                        ChairpersonId = committee.ChairpersonId,
                        MemberIds = committee.MemberIds.ToList(),
                        RoomId = committee.RoomId,
                        ProposedBy = committee.ProposedBy
                    };

                    // Get chairperson name
                    if (committee.ChairpersonId != Guid.Empty)
                    {
                        var chairperson = await _staffRepository.GetByIdAsync(committee.ChairpersonId, cancellationToken);
                        if (chairperson != null)
                        {
                            dto.ChairpersonName = chairperson.Name;
                        }
                    }

                    // Get room name
                    if (committee.RoomId.HasValue)
                    {
                        var room = await _roomRepository.GetByIdAsync(committee.RoomId.Value, cancellationToken);
                        if (room != null)
                        {
                            dto.RoomName = room.Name;
                        }
                    }

                    pendingDiscussions.Add(dto);
                }
            }
        }

        return Result.Success(pendingDiscussions);
    }

    private async Task<Guid?> GetProjectDepartmentId(Domain.Projects.Entities.GraduationProject project, CancellationToken cancellationToken)
    {
        // Get department from team if project has a team
        if (project.TeamId.HasValue)
        {
            var team = await _teamRepository.GetByIdAsync(project.TeamId.Value, cancellationToken);
            if (team != null)
            {
                // Get department from team leader or creator
                var leaderId = team.LeaderId ?? team.CreatorId;
                if (leaderId.HasValue)
                {
                    var departmentIds = await _studentRepository.GetStudentDepartmentIdsByIdsAsync(
                        new[] { leaderId.Value },
                        cancellationToken);
                    if (departmentIds.TryGetValue(leaderId.Value, out var deptId))
                    {
                        return deptId;
                    }
                }
            }
        }

        // Get department from student if project has a student (deprecated but still supported)
        if (project.StudentId.HasValue)
        {
            var student = await _studentRepository.GetByIdAsync(project.StudentId.Value, cancellationToken);
            if (student != null)
            {
                return student.DepartmentId;
            }
        }

        return null;
    }
}

