using MediatR;
using Sila.Application.Features.Projects.Rooms.Dtos;
using Sila.Domain.SharedKernel;

namespace Sila.Application.Features.Projects.Rooms.Queries.GetAvailableRooms;

/// <summary>
/// Query to get available rooms at a specific date and time
/// </summary>
public class GetAvailableRoomsQuery : IRequest<Result<List<RoomDto>>>
{
    public DateTime? DateTime { get; set; }
    public int? MinimumCapacity { get; set; }
    public bool ActiveOnly { get; set; } = true;
}

