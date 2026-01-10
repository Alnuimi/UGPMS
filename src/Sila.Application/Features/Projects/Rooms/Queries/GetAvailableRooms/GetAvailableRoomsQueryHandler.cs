using MediatR;
using Sila.Application.Features.Projects.Rooms.Dtos;
using Sila.Domain.Projects.Repositories;
using Sila.Domain.SharedKernel;

namespace Sila.Application.Features.Projects.Rooms.Queries.GetAvailableRooms;

internal sealed class GetAvailableRoomsQueryHandler : IRequestHandler<GetAvailableRoomsQuery, Result<List<RoomDto>>>
{
    private readonly IRoomRepository _roomRepository;

    public GetAvailableRoomsQueryHandler(IRoomRepository roomRepository)
    {
        _roomRepository = roomRepository;
    }

    public async Task<Result<List<RoomDto>>> Handle(GetAvailableRoomsQuery request, CancellationToken cancellationToken)
    {
        IReadOnlyList<Domain.Projects.Entities.Room> rooms;

        if (request.DateTime.HasValue)
        {
            // Get rooms available at specific date/time
            rooms = await _roomRepository.GetAvailableRoomsAsync(request.DateTime.Value, cancellationToken);
        }
        else if (request.ActiveOnly)
        {
            // Get all active rooms
            rooms = await _roomRepository.GetActiveRoomsAsync(cancellationToken);
        }
        else
        {
            // This would require a GetAll method, but for now we'll use GetActiveRooms
            rooms = await _roomRepository.GetActiveRoomsAsync(cancellationToken);
        }

        // Filter by minimum capacity if specified
        var filteredRooms = rooms.AsEnumerable();
        if (request.MinimumCapacity.HasValue)
        {
            filteredRooms = filteredRooms.Where(r => r.Capacity >= request.MinimumCapacity.Value);
        }

        var roomDtos = filteredRooms.Select(r => new RoomDto
        {
            Id = r.Id,
            Name = r.Name,
            Location = r.Location,
            Capacity = r.Capacity,
            AvailableFrom = r.AvailableFrom,
            AvailableTo = r.AvailableTo,
            IsActive = r.IsActive
        }).ToList();

        return Result.Success(roomDtos);
    }
}

