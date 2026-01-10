using MediatR;
using Sila.Domain.SharedKernel;

namespace Sila.Application.Features.Projects.Rooms.Commands.UpdateRoom;

public class UpdateRoomCommand : IRequest<Result>
{
    public Guid Id { get; set; }
    public string Name { get; set; } = string.Empty;
    public string? Location { get; set; }
    public int Capacity { get; set; }
    public TimeOnly? AvailableFrom { get; set; }
    public TimeOnly? AvailableTo { get; set; }
    public bool IsActive { get; set; }
}

