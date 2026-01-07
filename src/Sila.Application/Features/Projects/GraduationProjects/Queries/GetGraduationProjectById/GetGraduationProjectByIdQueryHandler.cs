using MediatR;
using Sila.Application.Features.Projects.GraduationProjects.Dtos;
using Sila.Domain.Academic.Repositories;
using Sila.Domain.Projects.Repositories;
using Sila.Domain.SharedKernel;

namespace Sila.Application.Features.Projects.GraduationProjects.Queries.GetGraduationProjectById;

internal sealed class GetGraduationProjectByIdQueryHandler : IRequestHandler<GetGraduationProjectByIdQuery, Result<GraduationProjectDto>>
{
    private readonly IGraduationProjectRepository _projectRepository;
    private readonly IStudentRepository _studentRepository;
    private readonly IUniversityStaffRepository _staffRepository;

    public GetGraduationProjectByIdQueryHandler(
        IGraduationProjectRepository projectRepository,
        IStudentRepository studentRepository,
        IUniversityStaffRepository staffRepository)
    {
        _projectRepository = projectRepository;
        _studentRepository = studentRepository;
        _staffRepository = staffRepository;
    }

    public async Task<Result<GraduationProjectDto>> Handle(GetGraduationProjectByIdQuery request, CancellationToken cancellationToken)
    {
        var project = await _projectRepository.GetByIdWithDetailsAsync(request.Id, cancellationToken);
        
        if (project == null)
        {
            return Result.Failure<GraduationProjectDto>(Error.NotFound(
                "GraduationProject.NotFound",
                $"Project with ID {request.Id} not found.",
                "The specified graduation project does not exist in the system."
            ));
        }

        string? studentName = null;
        Guid? studentId = null;

        if (project.StudentId.HasValue)
        {
            var student = await _studentRepository.GetByIdAsync(project.StudentId.Value, cancellationToken);
            studentName = student?.Name;
            studentId = project.StudentId;
        }

        // Get staff names for supervisors
        var staffIds = project.Supervisors?.Select(s => s.StaffId).Distinct().ToList() ?? new List<Guid>();
        var staffNames = staffIds.Any()
            ? await _staffRepository.GetStaffNamesByIdsAsync(staffIds, cancellationToken)
            : new Dictionary<Guid, string>();

        var dto = new GraduationProjectDto
        {
            Id = project.Id,
            Title = project.Title.Value,
            Description = project.Description,
            Status = project.Status.Value,
            StudentId = studentId ?? Guid.Empty,
            StudentName = studentName,
            TeamId = project.TeamId,
            ProjectProposalId = project.ProjectProposalId,
            CreatedDate = project.CreatedDate,
            SubmissionDate = project.SubmissionDate,
            StartedDate = project.StartedDate,
            Supervisors = project.Supervisors?.Select(s => new SupervisorDto
            {
                Id = s.Id,
                StaffId = s.StaffId,
                StaffName = staffNames.TryGetValue(s.StaffId, out var staffName) ? staffName : null,
                Role = s.Role.ToString(),
                AssignedDate = s.AssignedDate
            }).ToList() ?? new List<SupervisorDto>(),
            DiscussionCommittees = project.DiscussionCommittees?.Select(c => new DiscussionCommitteeDto
            {
                Id = c.Id,
                ChairpersonId = c.ChairpersonId,
                ChairpersonName = staffNames.TryGetValue(c.ChairpersonId, out var chairpersonName) ? chairpersonName : null,
                MemberIds = c.MemberIds?.Select(m => m.ToString()).ToList() ?? new List<string>(),
                MemberNames = c.MemberIds?.Select(m => staffNames.TryGetValue(m, out var memberName) ? memberName : null)
                    .Where(name => !string.IsNullOrEmpty(name))
                    .Cast<string>()
                    .ToList() ?? new List<string>(),
                ScheduledDate = c.ScheduledDate,
                Status = c.Status.Value,
                RoomId = c.RoomId,
                ProposedBy = c.ProposedBy,
                ApprovedBy = c.ApprovedBy,
                ApprovedAt = c.ApprovedAt,
                CancellationReason = c.CancellationReason,
                ChangedBy = c.ChangedBy,
                ChangedAt = c.ChangedAt
            }).ToList() ?? new List<DiscussionCommitteeDto>()
        };

        return Result.Success(dto);
    }
}

