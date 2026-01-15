using Microsoft.EntityFrameworkCore;
using Sila.Domain.Academic.Entities;
using Sila.Domain.Academic.Repositories;
using Sila.Infrastructure.Persistence;

namespace Sila.Infrastructure.Persistence.Repositories;

internal sealed class DepartmentRepository : IDepartmentRepository
{
    private readonly ApplicationDbContext _context;

    public DepartmentRepository(ApplicationDbContext context)
    {
        _context = context;
    }

    public async Task<Department?> GetByIdAsync(Guid id, CancellationToken cancellationToken = default)
    {
        return await _context.Departments
            .Include(d => d.Students)
            .FirstOrDefaultAsync(d => d.Id == id, cancellationToken);
    }

    public async Task<Department?> GetByCodeAsync(string code, CancellationToken cancellationToken = default)
    {
        return await _context.Departments
            .Include(d => d.Students)
            .FirstOrDefaultAsync(d => d.Code == code, cancellationToken);
    }

    public async Task<Department?> GetByHeadIdAsync(Guid headId, CancellationToken cancellationToken = default)
    {
        return await _context.Departments
            .Include(d => d.Students)
            .FirstOrDefaultAsync(d => d.HeadId == headId, cancellationToken);
    }

    public async Task<IEnumerable<Department>> GetByCollegeIdAsync(Guid collegeId, CancellationToken cancellationToken = default)
    {
        return await _context.Departments
            .Where(d => d.CollegeId == collegeId)
            .Include(d => d.Students)
            .ToListAsync(cancellationToken);
    }

    public async Task<IEnumerable<Department>> GetAllAsync(CancellationToken cancellationToken = default)
    {
        return await _context.Departments
            .Include(d => d.Students)
            .ToListAsync(cancellationToken);
    }

    public async Task<Dictionary<Guid, string>> GetDepartmentNamesByIdsAsync(IEnumerable<Guid> departmentIds, CancellationToken cancellationToken = default)
    {
        var departmentList = await _context.Departments
            .Where(d => departmentIds.Contains(d.Id))
            .Select(d => new { d.Id, d.Name })
            .ToListAsync(cancellationToken);

        return departmentList.ToDictionary(d => d.Id, d => d.Name);
    }

    public async Task<bool> ExistsAsync(Guid id, CancellationToken cancellationToken = default)
    {
        return await _context.Departments.AnyAsync(d => d.Id == id, cancellationToken);
    }

    public async Task<bool> HaveHeadAsync(Guid id, CancellationToken cancellationToken = default)
    {
        return await _context.Departments.AnyAsync(d => d.Id == id && d.HeadId != null, cancellationToken);
    }
    public async Task<bool> CodeExistsAsync(string code, CancellationToken cancellationToken = default)
    {
        return await _context.Departments.AnyAsync(d => d.Code == code, cancellationToken);
    }

    public async Task AddAsync(Department department, CancellationToken cancellationToken = default)
    {
        await _context.Departments.AddAsync(department, cancellationToken);
    }

    public void Update(Department department)
    {
        _context.Departments.Update(department);
    }

    public void Delete(Department department)
    {
        _context.Departments.Remove(department);
    }
}

