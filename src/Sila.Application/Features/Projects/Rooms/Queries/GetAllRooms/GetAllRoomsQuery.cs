using MediatR;
using Sila.Application.Features.Projects.Rooms.Dtos;
using Sila.Domain.SharedKernel;

namespace Sila.Application.Features.Projects.Rooms.Queries.GetAllRooms;

public class GetAllRoomsQuery : IRequest<Result<List<RoomDto>>>
{
    public bool ActiveOnly { get; set; } = false;
}

