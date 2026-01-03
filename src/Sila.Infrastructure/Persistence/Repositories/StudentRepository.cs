using Microsoft.EntityFrameworkCore;
using Sila.Domain.Academic.Entities;
using Sila.Domain.Academic.Repositories;
using Sila.Infrastructure.Persistence;

namespace Sila.Infrastructure.Persistence.Repositories;

internal sealed class StudentRepository : IStudentRepository
{
    private readonly ApplicationDbContext _context;

    public StudentRepository(ApplicationDbContext context)
    {
        _context = context;
    }

    public async Task<Student?> GetByIdAsync(Guid id, CancellationToken cancellationToken = default)
    {
        return await _context.Students
            .FirstOrDefaultAsync(s => s.Id == id, cancellationToken);
    }

    public async Task<Student?> GetByStudentNumberAsync(string studentNumber, CancellationToken cancellationToken = default)
    {
        return await _context.Students
            .FirstOrDefaultAsync(s => s.StudentNumber == studentNumber, cancellationToken);
    }

    public async Task<IEnumerable<Student>> GetByDepartmentIdAsync(Guid departmentId, CancellationToken cancellationToken = default)
    {
        return await _context.Students
            .Where(s => s.DepartmentId == departmentId)
            .ToListAsync(cancellationToken);
    }

    public async Task<IEnumerable<Student>> GetAllAsync(CancellationToken cancellationToken = default)
    {
        return await _context.Students
            .ToListAsync(cancellationToken);
    }

    public async Task<bool> ExistsAsync(Guid id, CancellationToken cancellationToken = default)
    {
        return await _context.Students.AnyAsync(s => s.Id == id, cancellationToken);
    }

    public async Task<bool> StudentNumberExistsAsync(string studentNumber, CancellationToken cancellationToken = default)
    {
        return await _context.Students.AnyAsync(s => s.StudentNumber == studentNumber, cancellationToken);
    }

    public async Task<Dictionary<Guid, string>> GetStudentNamesByIdsAsync(IEnumerable<Guid> studentIds, CancellationToken cancellationToken = default)
    {
        var studentList = await _context.Students
            .Where(s => studentIds.Contains(s.Id))
            .Select(s => new { s.Id, s.Name })
            .ToListAsync(cancellationToken);

        return studentList.ToDictionary(s => s.Id, s => s.Name);
    }

    public async Task<Dictionary<Guid, string>> GetStudentNumbersByIdsAsync(IEnumerable<Guid> studentIds, CancellationToken cancellationToken = default)
    {
        var studentList = await _context.Students
            .Where(s => studentIds.Contains(s.Id))
            .Select(s => new { s.Id, s.StudentNumber })
            .ToListAsync(cancellationToken);

        return studentList.ToDictionary(s => s.Id, s => s.StudentNumber);
    }

    public async Task<Dictionary<Guid, Guid>> GetStudentDepartmentIdsByIdsAsync(IEnumerable<Guid> studentIds, CancellationToken cancellationToken = default)
    {
        var studentList = await _context.Students
            .Where(s => studentIds.Contains(s.Id))
            .Select(s => new { s.Id, s.DepartmentId })
            .ToListAsync(cancellationToken);

        return studentList.ToDictionary(s => s.Id, s => s.DepartmentId);
    }

    public async Task AddAsync(Student student, CancellationToken cancellationToken = default)
    {
        await _context.Students.AddAsync(student, cancellationToken);
    }

    public void Update(Student student)
    {
        _context.Students.Update(student);
    }

    public void Delete(Student student)
    {
        _context.Students.Remove(student);
    }
}

