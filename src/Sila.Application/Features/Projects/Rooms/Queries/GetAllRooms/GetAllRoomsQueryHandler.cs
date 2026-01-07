using MediatR;
using Sila.Application.Features.Projects.Rooms.Dtos;
using Sila.Domain.Projects.Repositories;
using Sila.Domain.SharedKernel;

namespace Sila.Application.Features.Projects.Rooms.Queries.GetAllRooms;

internal sealed class GetAllRoomsQueryHandler : IRequestHandler<GetAllRoomsQuery, Result<List<RoomDto>>>
{
    private readonly IRoomRepository _roomRepository;

    public GetAllRoomsQueryHandler(IRoomRepository roomRepository)
    {
        _roomRepository = roomRepository;
    }

    public async Task<Result<List<RoomDto>>> Handle(GetAllRoomsQuery request, CancellationToken cancellationToken)
    {
        IReadOnlyList<Domain.Projects.Entities.Room> rooms;

        if (request.ActiveOnly)
        {
            rooms = await _roomRepository.GetActiveRoomsAsync(cancellationToken);
        }
        else
        {
            rooms = await _roomRepository.GetAllAsync(cancellationToken);
        }

        var roomDtos = rooms.Select(r => new RoomDto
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

