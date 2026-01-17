using MediatR;
using Sila.Application.Features.Identity.Users.Dtos;
using Sila.Domain.Academic.Repositories;
using Sila.Domain.Identity.Repositories;
using Sila.Domain.SharedKernel;

namespace Sila.Application.Features.Identity.Users.Queries.GetAllUsers;

internal sealed class GetAllUsersQueryHandler : IRequestHandler<GetAllUsersQuery, Result<List<UserDto>>>
{
    private readonly IUserRepository _userRepository;
    private readonly IStudentRepository _studentRepository;
    private readonly IUniversityStaffRepository _staffRepository;
    private readonly IDepartmentRepository _departmentRepository;

    public GetAllUsersQueryHandler(
        IUserRepository userRepository,
        IStudentRepository studentRepository,
        IUniversityStaffRepository staffRepository,
        IDepartmentRepository departmentRepository)
    {
        _userRepository = userRepository;
        _studentRepository = studentRepository;
        _staffRepository = staffRepository;
        _departmentRepository = departmentRepository;
    }

    public async Task<Result<List<UserDto>>> Handle(GetAllUsersQuery request, CancellationToken cancellationToken)
    {
        var users = await _userRepository.GetAllAsync(cancellationToken);
        var userRoleNames = await _userRepository.GetAllUsersRoleNamesAsync(cancellationToken);
        
        // Collect all student and staff IDs
        var studentIds = users.Where(u => u.StudentId.HasValue).Select(u => u.StudentId!.Value).Distinct().ToList();
        var staffIds = users.Where(u => u.StaffId.HasValue).Select(u => u.StaffId!.Value).Distinct().ToList();
        
        // Get student names and department IDs
        var studentNames = studentIds.Any()
            ? await _studentRepository.GetStudentNamesByIdsAsync(studentIds, cancellationToken)
            : new Dictionary<Guid, string>();
        var studentNumbers =  studentIds.Any()
            ? await _studentRepository.GetStudentNumbersByIdsAsync(studentIds, cancellationToken)
            : new Dictionary<Guid, string>();
        
        var studentDepartmentIds = studentIds.Any()
            ? await _studentRepository.GetStudentDepartmentIdsByIdsAsync(studentIds, cancellationToken)
            : new Dictionary<Guid, Guid>();
        
        // Get staff names
        var staffNames = staffIds.Any()
            ? await _staffRepository.GetStaffNamesByIdsAsync(staffIds, cancellationToken)
            : new Dictionary<Guid, string>();
        var staffNumbers = staffIds.Any()
            ? await _staffRepository.GetStaffNamesByIdsAsync(staffIds, cancellationToken)
            : new  Dictionary<Guid, string>();
        
        // Get all department IDs (from both students and staff)
        var allDepartmentIds = new List<Guid>();
        allDepartmentIds.AddRange(studentDepartmentIds.Values);
        
        // Get staff department IDs
        var staffList = staffIds.Any()
            ? await _staffRepository.GetAllAsync(cancellationToken)
            : new List<Domain.Academic.Entities.UniversityStaff>();
        
        var staffDepartmentIds = staffList
            .Where(s => staffIds.Contains(s.Id))
            .Select(s => s.DepartmentId)
            .Distinct()
            .ToList();
        
        allDepartmentIds.AddRange(staffDepartmentIds);
        allDepartmentIds = allDepartmentIds.Distinct().ToList();
        
        // Get department names
        var departmentNames = allDepartmentIds.Any()
            ? await _departmentRepository.GetDepartmentNamesByIdsAsync(allDepartmentIds, cancellationToken)
            : new Dictionary<Guid, string>();
        
        // Build staff to department mapping
        var staffDepartmentMap = staffList
            .Where(s => staffIds.Contains(s.Id))
            .ToDictionary(s => s.Id, s => s.DepartmentId);
        
        var result = new List<UserDto>();

        foreach (var user in users)
        {
            var roles = userRoleNames.TryGetValue(user.Id, out var roleList) ? roleList : new List<string>();
            
            string? studentName = null;
            string? staffName = null;
            string? departmentName = null;
            string? studentNumber = null;
            string? staffNumber = null;
            
            if (user.StudentId.HasValue)
            {
                studentNumbers.TryGetValue(user.StudentId.Value, out studentNumber);
                studentNames.TryGetValue(user.StudentId.Value, out studentName);
                if (studentDepartmentIds.TryGetValue(user.StudentId.Value, out var deptId))
                {
                    departmentNames.TryGetValue(deptId, out departmentName);
                }
            }
            else if (user.StaffId.HasValue)
            {
                staffNumbers.TryGetValue(user.StaffId.Value, out staffNumber);
                staffNames.TryGetValue(user.StaffId.Value, out staffName);
                if (staffDepartmentMap.TryGetValue(user.StaffId.Value, out var deptId))
                {
                    departmentNames.TryGetValue(deptId, out departmentName);
                }
            }
            
            result.Add(new UserDto
            {
                Id = user.Id,
                Username = user.Username,
                Email = user.Email,
                PhoneNumber = user.PhoneNumber,
                UserType = user.UserType.Value,
                IsEmailVerified = user.IsEmailVerified,
                IsWhatsAppVerified = user.IsWhatsAppVerified,
                IsActive = user.IsActive,
                IsLocked = user.IsLocked,
                LockedUntil = user.LockedUntil,
                LastLoginDate = user.LastLoginDate,
                Roles = roles,
                StudentName = studentName,
                StaffName = staffName,
                DepartmentName = departmentName,
                CreateAt = user.CreatedAt,
                StudentNumber = studentNumber,
                StaffNumber = staffNumber
                
            });
        }

        return Result.Success(result);
    }
}

