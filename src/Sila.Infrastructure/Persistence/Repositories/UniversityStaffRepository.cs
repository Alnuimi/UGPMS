using Microsoft.EntityFrameworkCore;
using Sila.Domain.Academic.Entities;
using Sila.Domain.Academic.Repositories;
using Sila.Infrastructure.Persistence;

namespace Sila.Infrastructure.Persistence.Repositories;

internal sealed class UniversityStaffRepository : IUniversityStaffRepository
{
    private readonly ApplicationDbContext _context;

    public UniversityStaffRepository(ApplicationDbContext context)
    {
        _context = context;
    }

    public async Task<UniversityStaff?> GetByIdAsync(Guid id, CancellationToken cancellationToken = default)
    {
        return await _context.UniversityStaff
            .FirstOrDefaultAsync(s => s.Id == id, cancellationToken);
    }

    public async Task<UniversityStaff?> GetByStaffNumberAsync(string staffNumber, CancellationToken cancellationToken = default)
    {
        return await _context.UniversityStaff
            .FirstOrDefaultAsync(s => s.StaffNumber == staffNumber, cancellationToken);
    }

    public async Task<IEnumerable<UniversityStaff>> GetByDepartmentIdAsync(Guid departmentId, CancellationToken cancellationToken = default)
    {
        return await _context.UniversityStaff
            .Where(s => s.DepartmentId == departmentId)
            .ToListAsync(cancellationToken);
    }

    public async Task<IEnumerable<UniversityStaff>> GetAllAsync(CancellationToken cancellationToken = default)
    {
        return await _context.UniversityStaff
            .ToListAsync(cancellationToken);
    }

    public async Task<bool> ExistsAsync(Guid id, CancellationToken cancellationToken = default)
    {
        return await _context.UniversityStaff.AnyAsync(s => s.Id == id, cancellationToken);
    }

    public async Task<bool> StaffNumberExistsAsync(string staffNumber, CancellationToken cancellationToken = default)
    {
        return await _context.UniversityStaff.AnyAsync(s => s.StaffNumber == staffNumber, cancellationToken);
    }

    public async Task<Dictionary<Guid, string>> GetStaffNamesByIdsAsync(IEnumerable<Guid> staffIds, CancellationToken cancellationToken = default)
    {
        var staffList = await _context.UniversityStaff
            .Where(s => staffIds.Contains(s.Id))
            .Select(s => new { s.Id, s.Name })
            .ToListAsync(cancellationToken);

        return staffList.ToDictionary(s => s.Id, s => s.Name);
    }

    public async Task AddAsync(UniversityStaff staff, CancellationToken cancellationToken = default)
    {
        await _context.UniversityStaff.AddAsync(staff, cancellationToken);
    }

    public void Update(UniversityStaff staff)
    {
        _context.UniversityStaff.Update(staff);
    }

    public void Delete(UniversityStaff staff)
    {
        _context.UniversityStaff.Remove(staff);
    }
}

