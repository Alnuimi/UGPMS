using Microsoft.EntityFrameworkCore;
using Sila.Domain.Academic.Entities;
using Sila.Domain.Academic.Repositories;
using Sila.Infrastructure.Persistence;

namespace Sila.Infrastructure.Persistence.Repositories;

internal sealed class CollegeRepository : ICollegeRepository
{
    private readonly ApplicationDbContext _context;

    public CollegeRepository(ApplicationDbContext context)
    {
        _context = context;
    }

    public async Task<College?> GetByIdAsync(Guid id, CancellationToken cancellationToken = default)
    {
        return await _context.Colleges
            .Include(c => c.Departments)
            .FirstOrDefaultAsync(c => c.Id == id, cancellationToken);
    }

    public async Task<College?> GetByCodeAsync(string code, CancellationToken cancellationToken = default)
    {
        return await _context.Colleges
            .Include(c => c.Departments)
            .FirstOrDefaultAsync(c => c.Code == code, cancellationToken);
    }

    public async Task<IEnumerable<College>> GetAllAsync(CancellationToken cancellationToken = default)
    {
        return await _context.Colleges
            .Include(c => c.Departments)
            .ToListAsync(cancellationToken);
    }

    public async Task<Dictionary<Guid, string>> GetCollegeNamesByIdsAsync(IEnumerable<Guid> collegeIds, CancellationToken cancellationToken = default)
    {
        var collegeList = await _context.Colleges
            .Where(c => collegeIds.Contains(c.Id))
            .Select(c => new { c.Id, c.Name })
            .ToListAsync(cancellationToken);

        return collegeList.ToDictionary(c => c.Id, c => c.Name);
    }

    public async Task<bool> ExistsAsync(Guid id, CancellationToken cancellationToken = default)
    {
        return await _context.Colleges.AnyAsync(c => c.Id == id, cancellationToken);
    }

    public async Task<bool> CodeExistsAsync(string code, CancellationToken cancellationToken = default)
    {
        return await _context.Colleges.AnyAsync(c => c.Code == code, cancellationToken);
    }

    public async Task AddAsync(College college, CancellationToken cancellationToken = default)
    {
        await _context.Colleges.AddAsync(college, cancellationToken);
    }

    public void Update(College college)
    {
        _context.Colleges.Update(college);
    }

    public void Delete(College college)
    {
        _context.Colleges.Remove(college);
    }
}

