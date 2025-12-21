using Microsoft.EntityFrameworkCore;
using Sila.Domain.Projects.Entities;
using Sila.Domain.Projects.Repositories;
using Sila.Infrastructure.Persistence;

namespace Sila.Infrastructure.Persistence.Repositories;

internal sealed class GraduationProjectRepository : IGraduationProjectRepository
{
    private readonly ApplicationDbContext _context;

    public GraduationProjectRepository(ApplicationDbContext context)
    {
        _context = context;
    }

    public async Task<GraduationProject?> GetByIdAsync(Guid id, CancellationToken cancellationToken = default)
    {
        return await _context.GraduationProjects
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

    public async Task<Dictionary<Guid, string>> GetProjectTitlesByIdsAsync(IEnumerable<Guid> projectIds, CancellationToken cancellationToken = default)
    {
        var projectList = await _context.GraduationProjects
            .Where(p => projectIds.Contains(p.Id))
            .Select(p => new { p.Id, Title = p.Title.Value })
            .ToListAsync(cancellationToken);

        return projectList.ToDictionary(p => p.Id, p => p.Title);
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
        _context.GraduationProjects.Update(project);
    }

    public void Delete(GraduationProject project)
    {
        _context.GraduationProjects.Remove(project);
    }
}

