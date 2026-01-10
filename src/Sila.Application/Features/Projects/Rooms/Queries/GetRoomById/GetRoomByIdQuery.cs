using MediatR;
using Sila.Application.Features.Projects.Rooms.Dtos;
using Sila.Domain.SharedKernel;

namespace Sila.Application.Features.Projects.Rooms.Queries.GetRoomById;

public class GetRoomByIdQuery : IRequest<Result<RoomDto>>
{
    public Guid Id { get; set; }
}

