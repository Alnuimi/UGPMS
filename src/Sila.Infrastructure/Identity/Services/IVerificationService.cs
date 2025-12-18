namespace Sila.Infrastructure.Identity.Services;

/// <summary>
/// Service for sending verification codes via Email or WhatsApp
/// </summary>
public interface IVerificationService
{
    Task SendEmailVerificationAsync(string email, string token);
    Task SendWhatsAppVerificationAsync(string phoneNumber, string code);
    string GenerateVerificationToken();
    string GenerateVerificationCode();
}

