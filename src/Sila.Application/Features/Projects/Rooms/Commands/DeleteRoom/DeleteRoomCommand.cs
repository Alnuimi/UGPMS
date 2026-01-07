using MediatR;
using Sila.Domain.SharedKernel;

namespace Sila.Application.Features.Projects.Rooms.Commands.DeleteRoom;

public class DeleteRoomCommand : IRequest<Result>
{
    public Guid Id { get; set; }
}

