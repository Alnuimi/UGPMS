namespace Sila.Application.Common.Email;

public interface IEmailService
{
    Task SendAsync(string recipient, string subject, string body);
    Task SendAsync(string recipient, string subject, string url, string content);
}