using FluentValidation;

namespace Sila.Application.Features.Projects.Rooms.Commands.UpdateRoom;

public class UpdateRoomCommandValidator : AbstractValidator<UpdateRoomCommand>
{
    public UpdateRoomCommandValidator()
    {
        RuleFor(x => x.Id)
            .NotEmpty().WithMessage("Room ID is required");

        RuleFor(x => x.Name)
            .NotEmpty().WithMessage("Room name is required")
            .MaximumLength(200).WithMessage("Room name must not exceed 200 characters");

        RuleFor(x => x.Location)
            .MaximumLength(500).WithMessage("Location must not exceed 500 characters");

        RuleFor(x => x.Capacity)
            .GreaterThan(0).WithMessage("Capacity must be greater than zero");

        RuleFor(x => x)
            .Must(x => !x.AvailableFrom.HasValue || !x.AvailableTo.HasValue || x.AvailableFrom.Value < x.AvailableTo.Value)
            .WithMessage("AvailableFrom must be before AvailableTo");
    }
}

