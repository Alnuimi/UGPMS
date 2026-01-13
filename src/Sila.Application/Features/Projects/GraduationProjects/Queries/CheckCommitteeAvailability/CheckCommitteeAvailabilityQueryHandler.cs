using MediatR;
using Sila.Domain.Projects.Repositories;
using Sila.Domain.SharedKernel;

namespace Sila.Application.Features.Projects.GraduationProjects.Queries.CheckCommitteeAvailability;

internal sealed class CheckCommitteeAvailabilityQueryHandler : IRequestHandler<CheckCommitteeAvailabilityQuery, Result<CommitteeAvailabilityResult>>
{
    private readonly IGraduationProjectRepository _projectRepository;

    public CheckCommitteeAvailabilityQueryHandler(IGraduationProjectRepository projectRepository)
    {
        _projectRepository = projectRepository;
    }

    public async Task<Result<CommitteeAvailabilityResult>> Handle(CheckCommitteeAvailabilityQuery request, CancellationToken cancellationToken)
    {
        var unavailableMembers = new List<Guid>();
        var allMembers = new List<Guid> { request.ChairpersonId };
        allMembers.AddRange(request.MemberIds);

        // Check if any committee member is already assigned to another discussion at the same time
        // This is a simplified check - in production, you might want more sophisticated scheduling
        var allProjects = await _projectRepository.GetAllAsync(cancellationToken);
        
        foreach (var project in allProjects)
        {
            foreach (var committee in project.DiscussionCommittees)
            {
                // Skip if cancelled
                if (committee.Status.Value == "Cancelled")
                    continue;

                // Check if scheduled at the same date and time
                // Ensure both dates are in the same timezone for comparison
                if (committee.ScheduledDate.HasValue)
                {
                    // var scheduledDateTime = committee.ScheduledDate.Value;
                    // var scheduledLocal = scheduledDateTime.Kind == DateTimeKind.Utc 
                    //     ? scheduledDateTime.ToLocalTime() 
                    //     : scheduledDateTime;
                    
                    // var requestLocal = request.DiscussionDate.Kind == DateTimeKind.Utc 
                    //     ? request.DiscussionDate.ToLocalTime() 
                    //     : request.DiscussionDate;
                    
                    // Check if within 2 hours (discussions typically last 1-2 hours)
                    var timeDifference = Math.Abs((committee.ScheduledDate.Value - request.DiscussionDate).TotalHours);
                    if (timeDifference < 2)
                {
                    // Check chairperson
                    if (committee.ChairpersonId == request.ChairpersonId)
                    {
                        if (!unavailableMembers.Contains(request.ChairpersonId))
                            unavailableMembers.Add(request.ChairpersonId);
                    }

                    // Check members
                    foreach (var memberId in request.MemberIds)
                    {
                        if (committee.MemberIds.Contains(memberId))
                        {
                            if (!unavailableMembers.Contains(memberId))
                                unavailableMembers.Add(memberId);
                        }
                    }
                    }
                }
            }
        }

        var result = new CommitteeAvailabilityResult
        {
            IsAvailable = unavailableMembers.Count == 0,
            UnavailableMembers = unavailableMembers,
            Message = unavailableMembers.Count > 0
                ? $"The following committee members are not available: {string.Join(", ", unavailableMembers)}"
                : "All committee members are available."
        };

        return Result.Success(result);
    }
}

