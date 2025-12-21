using MediatR;
using Sila.Application.Features.Projects.GraduationProjects.Dtos;
using Sila.Domain.Academic.Repositories;
using Sila.Domain.Projects.Repositories;

namespace Sila.Application.Features.Projects.GraduationProjects.Queries.GetAllGraduationProjects;

internal sealed class GetAllGraduationProjectsQueryHandler : IRequestHandler<GetAllGraduationProjectsQuery, List<GraduationProjectDto>>
{
    private readonly IGraduationProjectRepository _projectRepository;
    private readonly IStudentRepository _studentRepository;

    public GetAllGraduationProjectsQueryHandler(
        IGraduationProjectRepository projectRepository,
        IStudentRepository studentRepository)
    {
        _projectRepository = projectRepository;
        _studentRepository = studentRepository;
    }

    public async Task<List<GraduationProjectDto>> Handle(GetAllGraduationProjectsQuery request, CancellationToken cancellationToken)
    {
        var projects = await _projectRepository.GetAllAsync(cancellationToken);
        var students = await _studentRepository.GetAllAsync(cancellationToken);
        
        return projects.Select(p => new GraduationProjectDto
        {
            Id = p.Id,
            Title = p.Title.Value,
            Description = p.Description,
            Status = p.Status.Value,
            StudentId = p.StudentId ?? Guid.Empty,
            StudentName = p.StudentId.HasValue ? students.FirstOrDefault(s => s.Id == p.StudentId.Value)?.Name : null,
            CreatedDate = p.CreatedDate,
            SubmissionDate = p.SubmissionDate,
            Supervisors = p.Supervisors?.Select(s => new SupervisorDto
            {
                Id = s.Id,
                StaffId = s.StaffId,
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
    }
}

