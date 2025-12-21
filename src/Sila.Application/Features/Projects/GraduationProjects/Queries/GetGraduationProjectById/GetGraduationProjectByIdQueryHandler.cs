using MediatR;
using Sila.Application.Features.Projects.GraduationProjects.Dtos;
using Sila.Domain.Academic.Repositories;
using Sila.Domain.Projects.Repositories;

namespace Sila.Application.Features.Projects.GraduationProjects.Queries.GetGraduationProjectById;

internal sealed class GetGraduationProjectByIdQueryHandler : IRequestHandler<GetGraduationProjectByIdQuery, GraduationProjectDto>
{
    private readonly IGraduationProjectRepository _projectRepository;
    private readonly IStudentRepository _studentRepository;

    public GetGraduationProjectByIdQueryHandler(
        IGraduationProjectRepository projectRepository,
        IStudentRepository studentRepository)
    {
        _projectRepository = projectRepository;
        _studentRepository = studentRepository;
    }

    public async Task<GraduationProjectDto> Handle(GetGraduationProjectByIdQuery request, CancellationToken cancellationToken)
    {
        var project = await _projectRepository.GetByIdAsync(request.Id, cancellationToken);
        
        if (project == null)
        {
            throw new KeyNotFoundException($"Project with ID {request.Id} not found.");
        }

        string? studentName = null;
        Guid? studentId = null;

        if (project.StudentId.HasValue)
        {
            var student = await _studentRepository.GetByIdAsync(project.StudentId.Value, cancellationToken);
            studentName = student?.Name;
            studentId = project.StudentId;
        }

        return new GraduationProjectDto
        {
            Id = project.Id,
            Title = project.Title.Value,
            Description = project.Description,
            Status = project.Status.Value,
            StudentId = studentId ?? Guid.Empty,
            StudentName = studentName,
            CreatedDate = project.CreatedDate,
            SubmissionDate = project.SubmissionDate,
            Supervisors = project.Supervisors?.Select(s => new SupervisorDto
            {
                Id = s.Id,
                StaffId = s.StaffId,
                Role = s.Role.ToString(),
                AssignedDate = s.AssignedDate
            }).ToList() ?? new List<SupervisorDto>(),
            DiscussionCommittees = project.DiscussionCommittees?.Select(c => new DiscussionCommitteeDto
            {
                Id = c.Id,
                ChairpersonId = c.ChairpersonId,
                MemberIds = c.MemberIds?.Select(m => m.ToString()).ToList() ?? new List<string>(),
                ScheduledDate = c.ScheduledDate
            }).ToList() ?? new List<DiscussionCommitteeDto>()
        };
    }
}

