using MediatR;
using Sila.Domain.Common;
using Sila.Domain.Identity.Repositories;

namespace Sila.Application.Features.Identity.Auth.Commands.VerifyWhatsApp;

internal sealed class VerifyWhatsAppCommandHandler : IRequestHandler<VerifyWhatsAppCommand, Unit>
{
    private readonly IUserRepository _userRepository;
    private readonly IUnitOfWork _unitOfWork;

    public VerifyWhatsAppCommandHandler(
        IUserRepository userRepository,
        IUnitOfWork unitOfWork)
    {
        _userRepository = userRepository;
        _unitOfWork = unitOfWork;
    }

    public async Task<Unit> Handle(VerifyWhatsAppCommand request, CancellationToken cancellationToken)
    {
        var user = await _userRepository.GetByUsernameAsync(request.UsernameOrEmail, cancellationToken)
            ?? await _userRepository.GetByEmailAsync(request.UsernameOrEmail, cancellationToken);

        if (user == null)
        {
            throw new UnauthorizedAccessException("User not found");
        }

        if (user.WhatsAppVerificationCode != request.Code)
        {
            throw new UnauthorizedAccessException("Invalid verification code");
        }

        if (user.WhatsAppVerificationCodeExpiry.HasValue && user.WhatsAppVerificationCodeExpiry.Value < DateTime.UtcNow)
        {
            throw new UnauthorizedAccessException("Verification code has expired");
        }

        if (user.IsWhatsAppVerified)
        {
            throw new InvalidOperationException("WhatsApp is already verified");
        }

        user.MarkWhatsAppAsVerified();
        _userRepository.Update(user);
        await _unitOfWork.SaveChangesAsync(cancellationToken);

        return Unit.Value;
    }
}

