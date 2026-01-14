using Microsoft.EntityFrameworkCore;
using Sila.Application.Common.Clock;
using Sila.Domain.Projects.Entities;
using Sila.Domain.Projects.Repositories;
using Sila.Infrastructure.Persistence;

namespace Sila.Infrastructure.Persistence.Repositories;

internal sealed class GraduationProjectRepository : 
    IGraduationProjectRepository
{
    private readonly ApplicationDbContext _context;
    private readonly IDateTimeProvider _dateTimeProvider;

    public GraduationProjectRepository(ApplicationDbContext context, IDateTimeProvider dateTimeProvider)
       
    {
        _context = context;
        _dateTimeProvider = dateTimeProvider;
    }
    
   
    public async Task<GraduationProject?> GetByIdAsync(Guid id, CancellationToken cancellationToken = default)
    {
        return await _context.GraduationProjects
            .AsNoTracking() // عدم تتبع entity لتجنب مشاكل concurrency
            .FirstOrDefaultAsync(p => p.Id == id, cancellationToken);
    }

    public async Task<GraduationProject?> GetByIdWithDetailsAsync(Guid id, CancellationToken cancellationToken = default)
    {
        return await _context.GraduationProjects
            .Include(p => p.Supervisors)
            .Include(p => p.DiscussionCommittees)
            .FirstOrDefaultAsync(p => p.Id == id, cancellationToken);
    }

    public async Task<IEnumerable<GraduationProject>> GetByStudentIdAsync(Guid studentId, CancellationToken cancellationToken = default)
    {
        return await _context.GraduationProjects
            .Where(p => p.StudentId == studentId)
            .Include(p => p.Supervisors)
            .ToListAsync(cancellationToken);
    }

    public async Task<IEnumerable<GraduationProject>> GetBySupervisorIdAsync(Guid supervisorId, CancellationToken cancellationToken = default)
    {
        return await _context.GraduationProjects
            .Include(p => p.Supervisors)
            .Where(p => p.Supervisors.Any(s => s.StaffId == supervisorId))
            .ToListAsync(cancellationToken);
    }

    public async Task<IEnumerable<GraduationProject>> GetAllAsync(CancellationToken cancellationToken = default)
    {
        return await _context.GraduationProjects
            .Include(p => p.Supervisors)
            .Include(p => p.DiscussionCommittees)
            .ToListAsync(cancellationToken);
    }

    public async Task<IEnumerable<GraduationProject>> GetByDepartmentAsync(Guid departmentId, CancellationToken cancellationToken = default)
    {
        var studentIds = await _context.Students
            .Where(s => s.DepartmentId == departmentId)
            .Select(s => s.Id)
            .Distinct()
            .ToListAsync(cancellationToken);

        if (!studentIds.Any())
        {
            return Enumerable.Empty<GraduationProject>();
        }

        var teamIds = await _context.Teams
            .Where(t => t.LeaderId.HasValue && studentIds.Contains(t.LeaderId.Value))
            .Select(t => t.Id)
            .Distinct()
            .ToListAsync(cancellationToken);

        return await _context.GraduationProjects
            .Where(p => (p.TeamId.HasValue && teamIds.Contains(p.TeamId.Value)) || 
                        (p.StudentId.HasValue && studentIds.Contains(p.StudentId.Value)))
            .Include(p => p.Supervisors)
            .Include(p => p.DiscussionCommittees)
            .ToListAsync(cancellationToken);
    }

    public async Task<Dictionary<Guid, string>> GetProjectTitlesByIdsAsync(IEnumerable<Guid> projectIds, CancellationToken cancellationToken = default)
    {
        var projectList = await _context.GraduationProjects
            .Where(p => projectIds.Contains(p.Id))
            .Select(p => new { p.Id, Title = p.Title.Value })
            .ToListAsync(cancellationToken);

        return projectList.ToDictionary(p => p.Id, p => p.Title);
    }

    public async Task<(string Title, Guid? SupervisorId)?> GetProjectTitlesWithSupervisorIdByIdAsync(Guid id, CancellationToken cancellationToken = default)
    {
        // 1. Project into an anonymous object (EF understands this)
        var result = await _context.GraduationProjects
            .Where(p => p.Id == id)
            .Select(p => new 
            { 
                Title = p.Title.Value,
                SupervisorId = p.Supervisors
                                .Select(s => (Guid?)s.Id)
                                .FirstOrDefault() 
            })
            .FirstOrDefaultAsync(cancellationToken);

        // 2. Convert to Tuple in memory
        if (result == null) return null;

        return (result.Title, result.SupervisorId);
    }

    public async Task<GraduationProject?> GetProjectByTeamIdAsync(Guid teamId,
        CancellationToken cancellationToken = default)
    {
        return await _context.GraduationProjects
            .AsNoTracking()
            .Where(p => p.TeamId == teamId)
            .FirstOrDefaultAsync(cancellationToken);
    }

    public async Task<bool> ExistsAsync(Guid id, CancellationToken cancellationToken = default)
    {
        return await _context.GraduationProjects.AnyAsync(p => p.Id == id, cancellationToken);
    }

    public async Task AddAsync(GraduationProject project, CancellationToken cancellationToken = default)
    {
        await _context.GraduationProjects.AddAsync(project, cancellationToken);
    }

   public void Update(GraduationProject project)
{
    var entry = _context.Entry(project);
    
    if (entry.State == EntityState.Detached)
    {
        // Only attach if detached
        _context.GraduationProjects.Attach(project);
        entry.State = EntityState.Modified;
    }
    // If already tracked, EF Core will detect changes automatically
    // DO NOT set EntityState.Modified here - it forces update of ALL fields
    
    // Only explicitly track NEW child entities
    foreach (var committee in project.DiscussionCommittees)
    {
        var committeeEntry = _context.Entry(committee);
        if (committeeEntry.State == EntityState.Detached)
        {
            // New committee - mark as added
            committeeEntry.State = EntityState.Added;
        }
        // Existing committees will be tracked automatically by EF Core
    }
    
    // Same for Supervisors - only track new ones
    foreach (var supervisor in project.Supervisors)
    {
        var supervisorEntry = _context.Entry(supervisor);
        if (supervisorEntry.State == EntityState.Detached)
        {
            supervisorEntry.State = EntityState.Added;
        }
    }
}

    public void Delete(GraduationProject project)
    {
        _context.GraduationProjects.Remove(project);
    }

    // Child Entity operations - Supervisor
    public async Task<Supervisor?> GetSupervisorByIdAsync(Guid supervisorId, CancellationToken cancellationToken = default)
    {
        return await _context.Supervisors
            .FirstOrDefaultAsync(s => s.Id == supervisorId, cancellationToken);
    }

    public async Task AddSupervisorAsync(Supervisor supervisor, CancellationToken cancellationToken = default)
    {
        var entry = _context.Entry(supervisor);
        
        // إذا كانت الكيان غير متتبعة، أضفها
        if (entry.State == EntityState.Detached)
        {
            await _context.Supervisors.AddAsync(supervisor, cancellationToken);
        }
        // إذا كانت الكيان متتبعة بالفعل (Unchanged)، حددها كـ Added
        else if (entry.State == EntityState.Unchanged)
        {
            entry.State = EntityState.Added;
        }
        // إذا كانت الكيان في حالة Added أو Modified، لا نحتاج لفعل شيء
    }

    public void UpdateSupervisor(Supervisor supervisor)
    {
        var entry = _context.Entry(supervisor);
        if (entry.State == EntityState.Detached)
        {
            _context.Supervisors.Attach(supervisor);
        }
        entry.State = EntityState.Modified;
    }

    public void RemoveSupervisor(Supervisor supervisor)
    {
        _context.Supervisors.Remove(supervisor);
    }

    // Child Entity operations - DiscussionCommittee
    public async Task<DiscussionCommittee?> GetDiscussionCommitteeByIdAsync(Guid committeeId, CancellationToken cancellationToken = default)
    {
        return await _context.DiscussionCommittees
            .FirstOrDefaultAsync(c => c.Id == committeeId, cancellationToken);
    }

    public async Task AddDiscussionCommitteeAsync(DiscussionCommittee committee, CancellationToken cancellationToken = default)
    {
        await _context.DiscussionCommittees.AddAsync(committee, cancellationToken);
    }

    public void UpdateDiscussionCommittee(DiscussionCommittee committee)
    {
        var entry = _context.Entry(committee);
        if (entry.State == EntityState.Detached)
        {
            _context.DiscussionCommittees.Attach(committee);
        }
        entry.State = EntityState.Modified;
    }

    public void RemoveDiscussionCommittee(DiscussionCommittee committee)
    {
        _context.DiscussionCommittees.Remove(committee);
    }

    public async Task<IEnumerable<(GraduationProject Project, DiscussionCommittee Committee)>> GetDiscussionsNeedingRemindersAsync(
        int daysUntilDiscussion, 
        CancellationToken cancellationToken = default)
    {
        var targetDate = _dateTimeProvider.UtcNowOffSet.Date.AddDays(daysUntilDiscussion);
        var nextDay = targetDate.AddDays(1);

        // Load all committees with scheduled dates first (to avoid Value Object translation issues)
        // Then filter by Status and date in memory
        var allCommittees = await _context.DiscussionCommittees
            .Where(c => c.ScheduledDate.HasValue)
            .ToListAsync(cancellationToken);

        // Filter by Status and date in memory (after EF query execution)
        // This avoids EF Core Value Object translation issues
        var committees = allCommittees
            .Where(c => 
                c.Status.Value == "Approved" &&
                c.ScheduledDate!.Value.Date >= targetDate &&
                c.ScheduledDate.Value.Date < nextDay)
            .ToList();

        if (!committees.Any())
        {
            return Enumerable.Empty<(GraduationProject Project, DiscussionCommittee Committee)>();
        }

        // Get unique project IDs
        var projectIds = committees.Select(c => c.ProjectId).Distinct().ToList();

        // Load projects with their committees
        var projects = await _context.GraduationProjects
            .Include(p => p.DiscussionCommittees)
            .Where(p => projectIds.Contains(p.Id))
            .ToListAsync(cancellationToken);

        // Build result by matching committees with their projects
        var result = new List<(GraduationProject Project, DiscussionCommittee Committee)>();

        foreach (var committee in committees)
        {
            var project = projects.FirstOrDefault(p => p.Id == committee.ProjectId);
            if (project != null)
            {
                result.Add((project, committee));
            }
        }

        return result;
    }
}

