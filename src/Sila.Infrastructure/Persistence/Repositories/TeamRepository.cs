using Microsoft.EntityFrameworkCore;
using Sila.Domain.Projects.Entities;
using Sila.Domain.Projects.Repositories;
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
        _context.Teams.Update(team);
    }

    public async Task AddJoinRequestAsync(TeamJoinRequest joinRequest, CancellationToken cancellationToken = default)
    {
        await _context.TeamJoinRequests.AddAsync(joinRequest, cancellationToken);
    }

    public void Delete(Team team)
    {
        _context.Teams.Remove(team);
    }
}

