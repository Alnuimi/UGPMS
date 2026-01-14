using Microsoft.EntityFrameworkCore;
using Sila.Domain.Projects.Entities;
using Sila.Domain.Projects.Repositories;
using Sila.Domain.Projects.ValueObjects;
using Sila.Infrastructure.Persistence;

namespace Sila.Infrastructure.Persistence.Repositories;

internal sealed class TeamIncreaseRequestRepository : ITeamIncreaseRequestRepository
{
    private readonly ApplicationDbContext _context;

    public TeamIncreaseRequestRepository(ApplicationDbContext context)
    {
        _context = context;
    }

    public async Task<TeamIncreaseRequest?> GetByIdAsync(Guid id, CancellationToken cancellationToken = default)
    {
        return await _context.TeamIncreaseRequests
            .FirstOrDefaultAsync(r => r.Id == id, cancellationToken);
    }

    public async Task<IEnumerable<TeamIncreaseRequest>> GetByTeamIdAsync(Guid teamId, CancellationToken cancellationToken = default)
    {
        return await _context.TeamIncreaseRequests
            .Where(r => r.TeamId == teamId)
            .OrderByDescending(r => r.CreatedAt)
            .ToListAsync(cancellationToken);
    }

    public async Task<IEnumerable<TeamIncreaseRequest>> GetPendingByTeamIdAsync(Guid teamId, CancellationToken cancellationToken = default)
    {
        return await _context.TeamIncreaseRequests
            .Where(r => r.TeamId == teamId && r.Status == RequestStatus.Pending)
            .OrderByDescending(r => r.CreatedAt)
            .ToListAsync(cancellationToken);
    }

    public async Task<IEnumerable<TeamIncreaseRequest>> GetPendingByDepartmentIdAsync(Guid departmentId, CancellationToken cancellationToken = default)
    {
        // Get team IDs that belong to this department
        var teamIds = await _context.Teams
            .Where(t => t.Members.Any(m => 
                _context.Students.Any(s => s.Id == m.StudentId && s.DepartmentId == departmentId)))
            .Select(t => t.Id)
            .ToListAsync(cancellationToken);

        return await _context.TeamIncreaseRequests
            .Where(r => r.Status == RequestStatus.Pending && teamIds.Contains(r.TeamId))
            .OrderByDescending(r => r.CreatedAt)
            .ToListAsync(cancellationToken);
    }

    public async Task<int> CountTodayByTeamIdAsync(Guid teamId, CancellationToken cancellationToken = default)
    {
        var today = DateTimeOffset.UtcNow.Date;
        var tomorrow = today.AddDays(1);

        return await _context.TeamIncreaseRequests
            .CountAsync(r => r.TeamId == teamId &&
                           r.CreatedAt >= today &&
                           r.CreatedAt < tomorrow,
                       cancellationToken);
    }

    public void Add(TeamIncreaseRequest request)
    {
        _context.TeamIncreaseRequests.Add(request);
    }

    public void Update(TeamIncreaseRequest request)
    {
        var entry = _context.Entry(request);
        if (entry.State == EntityState.Detached)
        {
            _context.TeamIncreaseRequests.Attach(request);
        }
        entry.State = EntityState.Modified;
    }
}

