using Sila.Domain.Projects.Entities;

namespace Sila.Domain.Projects.Repositories;

/// <summary>
/// Repository interface for Room aggregate
/// Part of Domain Layer - defines the contract for room persistence
/// </summary>
public interface IRoomRepository
{
    /// <summary>
    /// Get room by ID
    /// </summary>
    Task<Room?> GetByIdAsync(Guid id, CancellationToken cancellationToken = default);

    /// <summary>
    /// Get all rooms
    /// </summary>
    Task<IReadOnlyList<Room>> GetAllAsync(CancellationToken cancellationToken = default);

    /// <summary>
    /// Get all active rooms
    /// </summary>
    Task<IReadOnlyList<Room>> GetActiveRoomsAsync(CancellationToken cancellationToken = default);

    /// <summary>
    /// Get rooms available at a specific date and time
    /// </summary>
    Task<IReadOnlyList<Room>> GetAvailableRoomsAsync(DateTime dateTime, CancellationToken cancellationToken = default);

    /// <summary>
    /// Get rooms with sufficient capacity for a number of people
    /// </summary>
    Task<IReadOnlyList<Room>> GetRoomsWithCapacityAsync(int capacity, CancellationToken cancellationToken = default);

    /// <summary>
    /// Check if a room is available at a specific date and time
    /// This checks both room availability and if it's already reserved for another discussion
    /// </summary>
    Task<bool> IsRoomAvailableAsync(Guid roomId, DateTimeOffset dateTime, CancellationToken cancellationToken = default);

    /// <summary>
    /// Get rooms by IDs
    /// </summary>
    Task<IReadOnlyList<Room>> GetByIdsAsync(IEnumerable<Guid> ids, CancellationToken cancellationToken = default);

    /// <summary>
    /// Get room names by IDs (for DTO mapping)
    /// </summary>
    Task<Dictionary<Guid, string>> GetRoomNamesByIdsAsync(IEnumerable<Guid> ids, CancellationToken cancellationToken = default);

    /// <summary>
    /// Add a new room
    /// </summary>
    Task AddAsync(Room room, CancellationToken cancellationToken = default);

    /// <summary>
    /// Update an existing room
    /// </summary>
    void Update(Room room);

    /// <summary>
    /// Delete a room
    /// </summary>
    void Delete(Room room);
}

