using Microsoft.AspNetCore.Http;
using MimeKit;
namespace Sila.Infrastructure.Email;

internal sealed class Message
{
    private readonly List<MailboxAddress> _to  = new List<MailboxAddress>();
    public IReadOnlyCollection<MailboxAddress> To => _to.AsReadOnly();
    public string From { get; private set; }
    public string Subject { get; private set; }
    public string Content { get; private set; }

    public IFormFileCollection? Attachments { get; private set; }

    private Message(IEnumerable<string> to,string from, string subject, string content, IFormFileCollection? attachments = default)
    {
        _to.AddRange(to.Select(x => new MailboxAddress("testName",x)));
        From = from;
        Subject = subject;
        Content = content;
        Attachments = attachments;
    }

    public static Message Create(IEnumerable<string> to,string from, string subject, string content,
        IFormFileCollection? attachments = default)
    {
        return new Message(to,from,subject,content,attachments );
    }   
}