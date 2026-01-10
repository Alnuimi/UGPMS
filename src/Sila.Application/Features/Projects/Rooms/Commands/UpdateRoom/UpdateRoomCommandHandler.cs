using MediatR;
using Sila.Domain.Common;
using Sila.Domain.Projects.Repositories;
using Sila.Domain.SharedKernel;

namespace Sila.Application.Features.Projects.Rooms.Commands.UpdateRoom;

internal sealed class UpdateRoomCommandHandler : IRequestHandler<UpdateRoomCommand, Result>
{
    private readonly IRoomRepository _roomRepository;
    private readonly IUnitOfWork _unitOfWork;

    public UpdateRoomCommandHandler(IRoomRepository roomRepository, IUnitOfWork unitOfWork)
    {
        _roomRepository = roomRepository;
        _unitOfWork = unitOfWork;
    }

    public async Task<Result> Handle(UpdateRoomCommand request, CancellationToken cancellationToken)
    {
        try
        {
            var room = await _roomRepository.GetByIdAsync(request.Id, cancellationToken);
            if (room == null)
            {
                return Result.Failure(Error.NotFound(
                    "Room.NotFound",
                    $"Room with ID {request.Id} not found.",
                    "The specified room does not exist in the system."
                ));
            }

            // Update room properties
            room.UpdateName(request.Name);
            room.UpdateLocation(request.Location);
            room.UpdateCapacity(request.Capacity);
            room.UpdateAvailableTime(request.AvailableFrom, request.AvailableTo);

            // Update active status
            if (request.IsActive && !room.IsActive)
            {
                room.Activate();
            }
            else if (!request.IsActive && room.IsActive)
            {
                room.Deactivate();
            }

            _roomRepository.Update(room);
            await _unitOfWork.SaveChangesAsync(cancellationToken);

            return Result.Success();
        }
        catch (ArgumentException ex)
        {
            return Result.Failure(Error.Validation(
                "Room.Validation",
                ex.Message,
                "Invalid room data provided."
            ));
        }
    }
}

