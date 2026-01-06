using Microsoft.EntityFrameworkCore;
using Sila.Domain.Projects.Entities;
using Sila.Domain.Projects.Repositories;
using Sila.Domain.Projects.ValueObjects;
using Sila.Infrastructure.Persistence;

namespace Sila.Infrastructure.Persistence.Repositories;

internal sealed class TeamRepository : ITeamRepository
{
    private readonly ApplicationDbContext _context;

    public TeamRepository(ApplicationDbContext context)
    {
        _context = context;
    }

    public async Task<Team?> GetByIdAsync(Guid id, CancellationToken cancellationToken = default)
    {
        return await _context.Teams
            .FirstOrDefaultAsync(t => t.Id == id, cancellationToken);
    }

    public async Task<Team?> GetByIdWithDetailsAsync(Guid id, CancellationToken cancellationToken = default)
    {
        return await _context.Teams
            .Include(t => t.Members)
            .Include(t => t.JoinRequests)
            .FirstOrDefaultAsync(t => t.Id == id, cancellationToken);
    }

    public async Task<Team?> GetByJoinLinkAsync(string joinLink, CancellationToken cancellationToken = default)
    {
        return await _context.Teams
            .Include(t => t.Members)
            .Include(t => t.JoinRequests)
            .FirstOrDefaultAsync(t => t.JoinLink == joinLink, cancellationToken);
    }

    public async Task<Team?> GetByLeaderIdAsync(Guid leaderId, CancellationToken cancellationToken = default)
    {
        return await _context.Teams
            .Include(t => t.Members)
            .FirstOrDefaultAsync(t => t.LeaderId == leaderId, cancellationToken);
    }

    public async Task<IEnumerable<Team>> GetByStudentIdAsync(Guid studentId, CancellationToken cancellationToken = default)
    {
        return await _context.Teams
            .Include(t => t.Members)
            .Include(t => t.JoinRequests)
            .Where(t => t.Members.Any(m => m.StudentId == studentId))
            .ToListAsync(cancellationToken);
    }

    public async Task<IEnumerable<Team>> GetByProjectIdAsync(Guid projectId, CancellationToken cancellationToken = default)
    {
        return await _context.Teams
            .Include(t => t.Members)
            .Where(t => t.ProjectId == projectId)
            .ToListAsync(cancellationToken);
    }

    public async Task<IEnumerable<Team>> GetAllAsync(CancellationToken cancellationToken = default)
    {
        return await _context.Teams
            .Include(t => t.Members)
            .ToListAsync(cancellationToken);
    }

    public async Task<IEnumerable<Team>> GetByIdsAsync(IEnumerable<Guid> ids, CancellationToken cancellationToken = default)
    {
        return await _context.Teams
            .Where(t => ids.Contains(t.Id))
            .Include(t => t.Members)
            .ToListAsync(cancellationToken);
    }

    public async Task<Dictionary<Guid, Guid>> GetTeamLeadersByIdsAsync(IEnumerable<Guid> teamIds, CancellationToken cancellationToken = default)
    {
        var teamList = await _context.Teams
            .Where(t => teamIds.Contains(t.Id))
            .Select(t => new { t.Id, LeaderId = t.LeaderId ?? t.CreatorId })
            .ToListAsync(cancellationToken);

        return teamList
            .Where(t => t.LeaderId.HasValue)
            .ToDictionary(t => t.Id, t => t.LeaderId!.Value);
    }

    public async Task<bool> ExistsAsync(Guid id, CancellationToken cancellationToken = default)
    {
        return await _context.Teams.AnyAsync(t => t.Id == id, cancellationToken);
    }

    public async Task<bool> JoinLinkExistsAsync(string joinLink, CancellationToken cancellationToken = default)
    {
        return await _context.Teams.AnyAsync(t => t.JoinLink == joinLink, cancellationToken);
    }

    public async Task<bool> StudentHasTeamAsync(Guid studentId, CancellationToken cancellationToken = default)
    {
        return await _context.Teams
            .AnyAsync(t => t.Members.Any(m => m.StudentId == studentId), cancellationToken);
    }

    public async Task AddAsync(Team team, CancellationToken cancellationToken = default)
    {
        await _context.Teams.AddAsync(team, cancellationToken);
    }

    public void Update(Team team)
    {
        var entry = _context.Entry(team);
        if (entry.State == EntityState.Detached)
        {
            _context.Teams.Attach(team);
        }
        // إذا كان Team متتبعاً بالفعل، EF Core سيكتشف التغييرات تلقائياً
        // لا نحتاج لاستدعاء Update() لأنه سيضع جميع الحقول في Modified حتى لو لم تتغير
    }

    public void Delete(Team team)
    {
        _context.Teams.Remove(team);
    }

    // Child Entity operations - TeamJoinRequest
    public async Task<TeamJoinRequest?> GetJoinRequestByIdAsync(Guid requestId, CancellationToken cancellationToken = default)
    {
        return await _context.TeamJoinRequests
            .AsNoTracking() // استخدام AsNoTracking لتجنب tracking conflicts
            .FirstOrDefaultAsync(r => r.Id == requestId, cancellationToken);
    }

    public async Task<IEnumerable<TeamJoinRequest>> GetInvitationsByStudentIdAsync(Guid studentId, CancellationToken cancellationToken = default)
    {
        return await _context.TeamJoinRequests
            .Where(r => r.StudentId == studentId && 
                       r.RequestType == JoinRequestType.ByInvitation && 
                       r.Status == RequestStatus.Pending)
            .ToListAsync(cancellationToken);
    }

    public async Task AddJoinRequestAsync(TeamJoinRequest joinRequest, CancellationToken cancellationToken = default)
    {
        await _context.TeamJoinRequests.AddAsync(joinRequest, cancellationToken);
    }

    public void UpdateJoinRequest(TeamJoinRequest joinRequest)
    {
        var entry = _context.Entry(joinRequest);
        
        // إذا كانت الكيان غير متتبعة، أضفها للـ tracking
        if (entry.State == EntityState.Detached)
        {
            _context.TeamJoinRequests.Attach(joinRequest);
            entry.State = EntityState.Modified;
        }
        // إذا كانت الكيان متتبعة بالفعل (Unchanged أو Modified)، فقط حدد الـ properties كـ Modified
        else if (entry.State == EntityState.Unchanged || entry.State == EntityState.Modified)
        {
            // لا نحتاج لتغيير State، فقط تحديث الـ properties
            // EF Core سيكتشف التغييرات تلقائياً للـ properties العادية
        }
        
        // التأكد من تحديث الـ Status property بشكل صريح
        // لأن RequestStatus هو value object وقد لا يكتشف EF Core التغييرات تلقائياً
        entry.Property(nameof(TeamJoinRequest.Status)).IsModified = true;
        entry.Property(nameof(TeamJoinRequest.RespondedDate)).IsModified = true;
        if (joinRequest.ResponseMessage != null)
        {
            entry.Property(nameof(TeamJoinRequest.ResponseMessage)).IsModified = true;
        }
    }

    public void RemoveJoinRequest(TeamJoinRequest joinRequest)
    {
        _context.TeamJoinRequests.Remove(joinRequest);
    }

    // Child Entity operations - TeamMember
    public async Task<TeamMember?> GetMemberByIdAsync(Guid memberId, CancellationToken cancellationToken = default)
    {
        return await _context.TeamMembers
            .FirstOrDefaultAsync(m => m.Id == memberId, cancellationToken);
    }

    public async Task AddMemberAsync(TeamMember member, CancellationToken cancellationToken = default)
    {
        await _context.TeamMembers.AddAsync(member, cancellationToken);
    }

    public void UpdateMember(TeamMember member)
    {
        var entry = _context.Entry(member);
        if (entry.State == EntityState.Detached)
        {
            _context.TeamMembers.Attach(member);
        }
        entry.State = EntityState.Modified;
    }

    public void RemoveMember(TeamMember member)
    {
        _context.TeamMembers.Remove(member);
    }
}

