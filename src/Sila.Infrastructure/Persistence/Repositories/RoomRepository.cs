using Microsoft.EntityFrameworkCore;
using Sila.Application.Common.Clock;
using Sila.Domain.Projects.Entities;
using Sila.Domain.Projects.Repositories;
using Sila.Infrastructure.Persistence;

namespace Sila.Infrastructure.Persistence.Repositories;

/// <summary>
/// Room Repository Implementation
/// Infrastructure Layer - EF Core implementation of IRoomRepository
/// </summary>
internal sealed class RoomRepository : IRoomRepository
{
    private readonly ApplicationDbContext _context;
    private IDateTimeProvider _dateTimeProvider;
    public RoomRepository(ApplicationDbContext context, IDateTimeProvider dateTimeProvider)
    {
        _context = context;
        _dateTimeProvider = dateTimeProvider;
    }

    public async Task<Room?> GetByIdAsync(Guid id, CancellationToken cancellationToken = default)
    {
        return await _context.Rooms
            .AsNoTracking()
            .FirstOrDefaultAsync(r => r.Id == id, cancellationToken);
    }

    public async Task<IReadOnlyList<Room>> GetAllAsync(CancellationToken cancellationToken = default)
    {
        return await _context.Rooms
            .AsNoTracking()
            .OrderBy(r => r.Name)
            .ToListAsync(cancellationToken);
    }

    public async Task<IReadOnlyList<Room>> GetActiveRoomsAsync(CancellationToken cancellationToken = default)
    {
        return await _context.Rooms
            .AsNoTracking()
            .Where(r => r.IsActive)
            .OrderBy(r => r.Name)
            .ToListAsync(cancellationToken);
    }

    public async Task<IReadOnlyList<Room>> GetAvailableRoomsAsync(DateTime dateTime, CancellationToken cancellationToken = default)
    {
        // Ensure we work with local time (not UTC) for time comparisons
        // If dateTime is UTC (Kind == Utc), convert to local time
        var localDateTime = dateTime.Kind == DateTimeKind.Utc 
            ? dateTime.ToLocalTime() 
            : dateTime;
        
        var time = TimeOnly.FromDateTime(localDateTime);
        var targetDate = localDateTime.Date;
        var nextDay = targetDate.AddDays(1);
        
        // First, get all rooms that are active and available at the specified time
        var candidateRooms = await _context.Rooms
            .AsNoTracking()
            .Where(r => r.IsActive)
            .Where(r => 
                (!r.AvailableFrom.HasValue || r.AvailableFrom.Value <= time) &&
                (!r.AvailableTo.HasValue || r.AvailableTo.Value >= time))
            .ToListAsync(cancellationToken);

        if (!candidateRooms.Any())
        {
            return new List<Room>();
        }

        // Get all discussion committees with scheduled dates on the target date
        // Load them first to avoid Value Object translation issues
        var allCommittees = await _context.DiscussionCommittees
            .AsNoTracking()
            .Where(dc => dc.ScheduledDate.HasValue &&
                        dc.ScheduledDate.Value.Date >= targetDate &&
                        dc.ScheduledDate.Value.Date < nextDay &&
                        dc.RoomId != null)
            .ToListAsync(cancellationToken);

        // Filter by Status in memory (after EF query execution)
        // This avoids EF Core Value Object translation issues
        // Also check if the time conflicts (within 2 hours to allow buffer for discussion duration)
        var reservedRoomIds = allCommittees
            .Where(dc => 
                dc.Status.Value != "Cancelled" && 
                dc.RoomId.HasValue &&
                dc.ScheduledDate.HasValue)
            .Where(dc =>
            {
                // Check if the scheduled time conflicts with the requested time
                // Allow 2-hour buffer (discussions typically last 1-2 hours)
                var scheduledDateTime = dc.ScheduledDate!.Value;
                // Ensure both dates are in the same timezone for comparison
                var scheduledLocal = scheduledDateTime == _dateTimeProvider.UtcNowOffSet
                    ? scheduledDateTime.ToLocalTime() 
                    : scheduledDateTime;
                var timeDifference = Math.Abs((scheduledLocal - localDateTime).TotalHours);
                return timeDifference < 2; // If within 2 hours, consider it a conflict
            })
            .Select(dc => dc.RoomId!.Value)
            .Distinct()
            .ToHashSet();

        // Filter out reserved rooms
        var availableRooms = candidateRooms
            .Where(r => !reservedRoomIds.Contains(r.Id))
            .OrderBy(r => r.Name)
            .ToList();

        return availableRooms;
    }

    public async Task<IReadOnlyList<Room>> GetRoomsWithCapacityAsync(int capacity, CancellationToken cancellationToken = default)
    {
        return await _context.Rooms
            .AsNoTracking()
            .Where(r => r.IsActive && r.Capacity >= capacity)
            .OrderBy(r => r.Capacity)
            .ThenBy(r => r.Name)
            .ToListAsync(cancellationToken);
    }

    public async Task<bool> IsRoomAvailableAsync(Guid roomId, DateTimeOffset dateTime, CancellationToken cancellationToken = default)
    {
        var room = await _context.Rooms
            .AsNoTracking()
            .FirstOrDefaultAsync(r => r.Id == roomId, cancellationToken);

        if (room == null || !room.IsActive)
            return false;

        // Ensure we work with local time (not UTC) for time comparisons
        var localDateTime =dateTime.DateTime;
            // ? dateTime.ToLocalTime() 
            // : dateTime;

        // Check if room is available at the specified time
        if (!room.IsAvailableAt(localDateTime))
            return false;

        // Check if room is already reserved for another discussion at the same time
        // Load committees first to avoid Value Object translation issues
        var committeesOnDate = await _context.DiscussionCommittees
            .AsNoTracking()
            .Where(dc => 
                dc.RoomId == roomId &&
                dc.ScheduledDate.HasValue &&
                dc.ScheduledDate.Value.Date == localDateTime.Date)
            .ToListAsync(cancellationToken);

        // Filter by Status in memory (after EF query execution)
        // Also check if the time conflicts (within 2 hours)
        var isReserved = committeesOnDate
            .Where(dc => dc.Status.Value != "Cancelled")
            .Any(dc =>
            {
                var scheduledDateTime = dc.ScheduledDate!.Value;
                // var scheduledLocal = scheduledDateTime ==  
                //     ? scheduledDateTime.ToLocalTime() 
                //     : scheduledDateTime;
                var timeDifference = Math.Abs((scheduledDateTime - dateTime).TotalHours);
                return timeDifference < 2; // If within 2 hours, consider it a conflict
            });

        return !isReserved;
    }

    public async Task<IReadOnlyList<Room>> GetByIdsAsync(IEnumerable<Guid> ids, CancellationToken cancellationToken = default)
    {
        var idsList = ids.ToList();
        if (!idsList.Any())
            return new List<Room>();

        return await _context.Rooms
            .AsNoTracking()
            .Where(r => idsList.Contains(r.Id))
            .ToListAsync(cancellationToken);
    }

    public async Task<Dictionary<Guid, string>> GetRoomNamesByIdsAsync(IEnumerable<Guid> ids, CancellationToken cancellationToken = default)
    {
        var idsList = ids.ToList();
        if (!idsList.Any())
            return new Dictionary<Guid, string>();

        return await _context.Rooms
            .AsNoTracking()
            .Where(r => idsList.Contains(r.Id))
            .ToDictionaryAsync(r => r.Id, r => r.Name, cancellationToken);
    }

    public async Task AddAsync(Room room, CancellationToken cancellationToken = default)
    {
        await _context.Rooms.AddAsync(room, cancellationToken);
    }

    public void Update(Room room)
    {
        _context.Rooms.Update(room);
    }

    public void Delete(Room room)
    {
        _context.Rooms.Remove(room);
    }
}

