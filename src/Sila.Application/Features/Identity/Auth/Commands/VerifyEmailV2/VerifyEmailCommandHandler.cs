using MediatR;
using Microsoft.Extensions.Logging;
using Sila.Application.Common.Caching;
using Sila.Domain.Common;
using Sila.Domain.Identity.Repositories;
using Sila.Domain.SharedKernel;

namespace Sila.Application.Features.Identity.Auth.Commands.VerifyEmailV2;

internal sealed class VerifyEmailCommandHandler  : IRequestHandler<VerifyEmailCommand, Result>
{
    private readonly ICacheService _cacheService;
    private readonly IUserRepository _userRepository;
    private readonly IUnitOfWork _unitOfWork;
    private readonly ILogger<VerifyEmailCommandHandler>  _logger;
    public VerifyEmailCommandHandler(
        ICacheService cacheService,
        IUserRepository userRepository,
        IUnitOfWork unitOfWork,
        ILogger<VerifyEmailCommandHandler> logger)
    {
        _cacheService = cacheService;
        _userRepository = userRepository;
        _unitOfWork = unitOfWork;
        _logger = logger;
    }
    public async Task<Result> Handle(VerifyEmailCommand request, CancellationToken cancellationToken)
    {
        var user = await _userRepository.GetByEmailAsync(request.Email, cancellationToken);
        if (user is null)
        {
            _logger.LogWarning($"User {request.Email} does not exist.");
            return Result.Failure(Error.Validation(
                "Auth.VerifyEmail.InvalidCredentials",
                "Invalid email or code",
                "The provided code/email  is incorrect."
            ));
        }

        if (user.IsEmailVerified)
        {
            _logger.LogWarning($"User {request.Email} is verify email old ago.");
            return Result.Failure(Error.Validation(
                "Auth.VerifyEmail.InvalidCredentials",
                "Invalid email or code",
                "The provided code/email  is incorrect."
            ));
        }
        var key = CacheKeys.EmailVerification(user.Id, request.Email);
        _logger.LogInformation("Generate cach key {key}",key);
        var cacheItem = await _cacheService.GetAsync<EmailVerificationCacheItem>(key, cancellationToken);
        
        if(cacheItem is null)
            return Result.Failure(Error.Validation("User.VerifyEmail.Key.NotExist","Invalid credentials."));
        
        if (!string.Equals(cacheItem.Code, request.Code, StringComparison.Ordinal))
            return Result.Failure<bool>(Error.Validation("User.VerifyEmail.Code.NotValid","Invalid credentials."));

        // var user = await _userRepository.GetByIdAsync(request.UserId, cancellationToken);
     
        
     
       
        user.MarkEmailAsVerified();
        
        await _cacheService.RemoveAsync(key, cancellationToken);
        await _unitOfWork.SaveChangesAsync(cancellationToken);
        
        return Result.Success();
    }
}