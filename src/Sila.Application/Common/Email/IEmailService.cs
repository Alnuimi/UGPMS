namespace Sila.Application.Common.Email;

public interface IEmailService
{
    Task SendAsync(string recipient, string subject, string body);
}