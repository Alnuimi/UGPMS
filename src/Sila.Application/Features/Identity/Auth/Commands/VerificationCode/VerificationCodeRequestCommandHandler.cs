using MediatR;
using Microsoft.Extensions.Logging;
using Sila.Application.Common.Clock;
using Sila.Application.Common.Interfaces;
using Sila.Application.Features.Identity.Auth.ApplicationEvents;
using Sila.Domain.Common;
using Sila.Domain.Identity.Repositories;
using Sila.Domain.SharedKernel;

namespace Sila.Application.Features.Identity.Auth.Commands.VerificationCode;

internal sealed class VerificationCodeRequestCommandHandler : IRequestHandler<VerificationCodeRequestCommand, Result>
{
    private readonly IApplicationEventService _eventService;
    private readonly IUserRepository _userRepository;
    private readonly IUnitOfWork _unitOfWork;
    private readonly IDateTimeProvider _dateTimeProvider;
    private readonly ILogger<VerificationCodeRequestCommandHandler> _logger;

    public VerificationCodeRequestCommandHandler(
        IApplicationEventService eventService,
        IUserRepository userRepository,
        IUnitOfWork unitOfWork,
        IDateTimeProvider dateTimeProvider,
        ILogger<VerificationCodeRequestCommandHandler> logger)
    {
        _eventService = eventService;
        _userRepository = userRepository;
        _unitOfWork = unitOfWork;
        _dateTimeProvider = dateTimeProvider;
        _logger = logger;
    }
    public async Task<Result> Handle(VerificationCodeRequestCommand request, CancellationToken cancellationToken)
    {
        var user = await _userRepository.GetByEmailAsync(request.Email, cancellationToken);
        if (user is null)
        {
            _logger.LogWarning($"User {request.Email} does not exist.");
            return Result.Failure(Error.Validation(
                "Auth.VerificationCode.InvalidCredentials",
                "Invalid email or code",
                "The provided code/email  is incorrect."
            ));
        }
        if (user.IsEmailVerified)
        {
            _logger.LogWarning($"User {request.Email} is verify email old ago.");
            return Result.Failure(Error.Validation(
                "Auth.VerificationCode.InvalidCredentials",
                "Invalid email or code",
                "The provided code/email  is incorrect."
            ));
        }
        _eventService.Publish(new VerificationCodeRequestedEvent(user.Id, request.Email, _dateTimeProvider.UtcNowOffSet));
        await _unitOfWork.SaveChangesAsync(cancellationToken);
        return Result.Success();
    }
}