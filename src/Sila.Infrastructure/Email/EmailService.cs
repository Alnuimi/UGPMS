using MailKit.Net.Smtp;
using Microsoft.Extensions.Logging;
using Microsoft.Extensions.Options;
using MimeKit;
using Sila.Application.Common.Email;

namespace Sila.Infrastructure.Email;

internal sealed class EmailService :IEmailService
{
    private readonly ILogger<EmailService> _logger;
    private readonly EmailConfiguration _emailConfig;
    
    public EmailService(ILogger<EmailService> logger, IOptions<EmailConfiguration> emailConfig)
    {
        _logger = logger;
        _emailConfig = emailConfig.Value;
    }
    public async Task SendAsync(string recipient, string subject, string body)
    {
        var to = new List<string>
        {
            recipient
        };
        _logger.LogInformation("Start Sending email to {email}, subject is {subject}, body is {body} processed successfully", recipient,subject,body);
        var message = Message.Create(to, _emailConfig.From, subject, body);
        await SendAsync(message.CreateEmailMessage());
        await Task.CompletedTask;
        _logger.LogInformation("End Sending email to {email}, subject is {subject}, body is {body} processed successfully", recipient,subject,body);
    }
    
    public async Task SendAsync(string recipient, string subject, string url, string content)
    {
        var to = new List<string>
        {
            recipient
        };
        _logger.LogInformation("Start Sending email to {email}, subject is {subject}, body is {body} processed successfully", recipient,subject,url);
        var message = Message.Create(to, _emailConfig.From, subject,content);
        await SendAsync(message.CreateEmailMessage(url));
        await Task.CompletedTask;
        _logger.LogInformation("End Sending email to {email}, subject is {subject}, body is {body} processed successfully", recipient,subject,url);
    }
    private async Task SendAsync(MimeMessage mailMessage)
    {
        using (var client = new SmtpClient())
        {

            await client.ConnectAsync(_emailConfig.SmtpServer, _emailConfig.Port, true);
            client.AuthenticationMechanisms.Remove("XOAUTH2");
            await client.AuthenticateAsync(_emailConfig.Username, _emailConfig.Password);

            await client.SendAsync(mailMessage);
            // client.
            // }
            // catch
            // {
            //     //log an error message or throw an exception, or both.
            //     throw;
            // }
            // finally
            // {
            //     await client.DisconnectAsync(true);
            //     client.Dispose();
            // }
        }
    }
}