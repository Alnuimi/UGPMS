namespace Sila.Infrastructure.Email;

public class EmailConfiguration
{
    public string From { get; init; }
    
    public  string SmtpServer { get; init; }
    
    public int Port {get; init;}
    
    public string PopServer { get; init; }
    
    public int PopPort { get; init; }
    
    public string ImapServer { get; init; }
    
    public int ImapPort { get; init; }
    
    public string Username { get; init; }
    
    public string Password { get; init; }
}