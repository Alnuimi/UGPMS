using MediatR;
using Sila.Application.Features.Projects.Rooms.Dtos;
using Sila.Domain.Projects.Repositories;
using Sila.Domain.SharedKernel;

namespace Sila.Application.Features.Projects.Rooms.Queries.GetRoomById;

internal sealed class GetRoomByIdQueryHandler : IRequestHandler<GetRoomByIdQuery, Result<RoomDto>>
{
    private readonly IRoomRepository _roomRepository;

    public GetRoomByIdQueryHandler(IRoomRepository roomRepository)
    {
        _roomRepository = roomRepository;
    }

    public async Task<Result<RoomDto>> Handle(GetRoomByIdQuery request, CancellationToken cancellationToken)
    {
        var room = await _roomRepository.GetByIdAsync(request.Id, cancellationToken);
        if (room == null)
        {
            return Result.Failure<RoomDto>(Error.NotFound(
                "Room.NotFound",
                $"Room with ID {request.Id} not found.",
                "The specified room does not exist in the system."
            ));
        }

        var roomDto = new RoomDto
        {
            Id = room.Id,
            Name = room.Name,
            Location = room.Location,
            Capacity = room.Capacity,
            AvailableFrom = room.AvailableFrom,
            AvailableTo = room.AvailableTo,
            IsActive = room.IsActive
        };

        return Result.Success(roomDto);
    }
}

