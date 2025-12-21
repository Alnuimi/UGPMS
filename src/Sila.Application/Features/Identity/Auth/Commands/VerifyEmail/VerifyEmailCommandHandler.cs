using MediatR;
using Sila.Domain.Common;
using Sila.Domain.Identity.Repositories;

namespace Sila.Application.Features.Identity.Auth.Commands.VerifyEmail;

internal sealed class VerifyEmailCommandHandler : IRequestHandler<VerifyEmailCommand, Unit>
{
    private readonly IUserRepository _userRepository;
    private readonly IUnitOfWork _unitOfWork;

    public VerifyEmailCommandHandler(
        IUserRepository userRepository,
        IUnitOfWork unitOfWork)
    {
        _userRepository = userRepository;
        _unitOfWork = unitOfWork;
    }

    public async Task<Unit> Handle(VerifyEmailCommand request, CancellationToken cancellationToken)
    {
        var users = await _userRepository.GetAllAsync(cancellationToken);
        var user = users.FirstOrDefault(u => u.EmailVerificationToken == request.Token);

        if (user == null)
        {
            throw new UnauthorizedAccessException("Invalid verification token");
        }

        if (user.EmailVerificationTokenExpiry.HasValue && user.EmailVerificationTokenExpiry.Value < DateTime.UtcNow)
        {
            throw new UnauthorizedAccessException("Verification token has expired");
        }

        if (user.IsEmailVerified)
        {
            throw new InvalidOperationException("Email is already verified");
        }

        user.MarkEmailAsVerified();
        _userRepository.Update(user);
        await _unitOfWork.SaveChangesAsync(cancellationToken);

        return Unit.Value;
    }
}

