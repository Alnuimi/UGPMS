using MediatR;
using Sila.Application.Common.Interfaces;
using Sila.Domain.Common;
using Sila.Domain.Identity.Repositories;

namespace Sila.Application.Features.Identity.Auth.Commands.ResendVerification;

internal sealed class ResendVerificationCommandHandler : IRequestHandler<ResendVerificationCommand, Unit>
{
    private readonly IUserRepository _userRepository;
    private readonly IVerificationService _verificationService;
    private readonly IUnitOfWork _unitOfWork;

    public ResendVerificationCommandHandler(
        IUserRepository userRepository,
        IVerificationService verificationService,
        IUnitOfWork unitOfWork)
    {
        _userRepository = userRepository;
        _verificationService = verificationService;
        _unitOfWork = unitOfWork;
    }

    public async Task<Unit> Handle(ResendVerificationCommand request, CancellationToken cancellationToken)
    {
        var user = await _userRepository.GetByUsernameAsync(request.UsernameOrEmail, cancellationToken)
            ?? await _userRepository.GetByEmailAsync(request.UsernameOrEmail, cancellationToken);

        if (user == null)
        {
            throw new KeyNotFoundException("User not found");
        }

        if (user.PreferredVerificationMethod.Value == "Email")
        {
            if (user.IsEmailVerified)
            {
                throw new InvalidOperationException("Email is already verified");
            }

            var token = _verificationService.GenerateVerificationToken();
            user.SetEmailVerificationToken(token, DateTime.UtcNow.AddHours(24));
            await _verificationService.SendEmailVerificationAsync(user.Email, token);
        }
        else if (user.PreferredVerificationMethod.Value == "WhatsApp")
        {
            if (string.IsNullOrWhiteSpace(user.PhoneNumber))
            {
                throw new InvalidOperationException("Phone number is not set");
            }

            if (user.IsWhatsAppVerified)
            {
                throw new InvalidOperationException("WhatsApp is already verified");
            }

            var code = _verificationService.GenerateVerificationCode();
            user.SetWhatsAppVerificationCode(code, DateTime.UtcNow.AddMinutes(10));
            await _verificationService.SendWhatsAppVerificationAsync(user.PhoneNumber, code);
        }

        _userRepository.Update(user);
        await _unitOfWork.SaveChangesAsync(cancellationToken);

        return Unit.Value;
    }
}

