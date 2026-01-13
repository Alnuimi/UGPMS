using MimeKit;

namespace Sila.Infrastructure.Email;

internal static class MessageSetup
{
    // FINAL FIX: Using a secure Image Proxy (Weserv) to automatically:
    // 1. Convert your HTTP URL to HTTPS (so Gmail/Outlook don't block it).
    // 2. Convert the SVG to PNG (so all email clients can display it).
    // This is the most reliable method without setting up your own HTTPS server.
    private static string SecureLogoUrl = "https://images.weserv.nl/?url=silaapi.runasp.net/sila-logo.svg&w=128&output=png";

    // Custom Header Layout
    private static string SilaLogoHeader = $@"
    <div align=""center"" style=""margin-bottom: 24px;"">
        <!-- Logo Container -->
        <div style=""display: inline-block; width: 96px; height: 96px; border: 1px solid #e5e7eb; border-radius: 14px; background-color: #ffffff; box-shadow: 0 1px 2px 0 rgba(0,0,0,0.05); text-align: center; vertical-align: middle; line-height: 96px;"">
            <!-- Secure PNG Logo from Proxy -->
            <img src=""{SecureLogoUrl}"" alt=""Sila Logo"" width=""64"" height=""64"" style=""vertical-align: middle; display: inline-block; border: 0;""/>
        </div>
        <!-- Text Container -->
        <div style=""margin-top: 10px; text-align: center;"">
            <span style=""display: block; font-family: sans-serif; font-size: 32px; font-weight: 900; color: #111827; letter-spacing: -1px; line-height: 1;"">Sila</span>
            <span style=""display: block; font-family: sans-serif; font-size: 14px; font-weight: 700; color: #111827; text-transform: uppercase; letter-spacing: 4px; opacity: 0.8; margin-top: 4px;"">صلة</span>
        </div>
    </div>";

    private static string htmlTemplate = @"<!DOCTYPE html>
<html lang=""ar"" dir=""rtl"">
<head>
    <meta charset=""UTF-8"">
    <meta name=""viewport"" content=""width=device-width, initial-scale=1.0"">
    <title>تفعيل الحساب</title>
    <style>
        @import url('https://fonts.googleapis.com/css2?family=Cairo:wght@400;600;700;900&display=swap');
    </style>
</head>
<body style=""margin: 0; padding: 0; background-color: #f3f4f6; font-family: 'Cairo', 'Segoe UI', Tahoma, Geneva, Verdana, sans-serif; direction: rtl;"">
    <div style=""background-color: #f3f4f6; padding: 40px 0;"">
        <table border=""0"" cellpadding=""0"" cellspacing=""0"" width=""100%"" style=""max-width: 600px; margin: 0 auto; background-color: #ffffff; border-radius: 8px; overflow: hidden; box-shadow: 0 4px 6px rgba(0,0,0,0.05);"">
            <tr>
                <td style=""padding: 30px 40px; background-color: #ffffff; border-bottom: 1px solid #f0f0f0; text-align: center;"">
                    {2}
                </td>
            </tr>
            <tr>
                <td style=""padding: 40px 40px 30px;"">
                    <h1 style=""margin: 0 0 20px; color: #111827; font-size: 24px; font-weight: 700; line-height: 1.3;"">
                        تفعيل الحساب
                    </h1>
                    <p style=""margin: 0 0 25px; color: #4b5563; font-size: 16px; line-height: 1.6;"">
                        مرحباً بك في نظام Sila لإدارة مشاريع التخرج.
                        <br>
                        لتأمين حسابك وإكمال عملية التسجيل، يرجى استخدام رمز التحقق أدناه:
                    </p>
                    <div style=""background-color: #f9fafb; border: 1px solid #e5e7eb; border-radius: 8px; padding: 25px; text-align: center; margin-bottom: 30px;"">
                        <span style=""display: block; color: #4f46e5; font-size: 32px; font-weight: 700; letter-spacing: 5px; font-family: 'Courier New', monospace;"">
                            {0}
                        </span>
                        <span style=""display: block; margin-top: 10px; color: #6b7280; font-size: 13px;"">
                            رمز التحقق صالح لمدة 10 دقائق
                        </span>
                    </div>
                    <table border=""0"" cellpadding=""0"" cellspacing=""0"" width=""100%"" style=""background-color: #fffbeb; border: 1px solid #fcd34d; border-radius: 6px;"">
                        <tr>
                            <td style=""padding: 15px;"">
                                <p style=""margin: 0; color: #92400e; font-size: 14px; line-height: 1.5;"">
                                    <strong>تنبيه أمني:</strong> لا تقم بمشاركة هذا الرمز مع أي شخص. موظفو النظام لن يطلبوا منك كلمة المرور أو رمز التحقق أبداً.
                                </p>
                            </td>
                        </tr>
                    </table>
                </td>
            </tr>
            <tr>
                <td style=""background-color: #f9fafb; padding: 25px 40px; text-align: center; border-top: 1px solid #e5e7eb;"">
                    <p style=""margin: 0 0 10px; color: #6b7280; font-size: 14px;"">
                        © {1} نظام Sila لإدارة مشاريع التخرج. جميع الحقوق محفوظة.
                    </p>
                    <p style=""margin: 0; color: #9ca3af; font-size: 12px;"">
                        هذه رسالة آلية، يرجى عدم الرد عليها مباشرة.
                    </p>
                </td>
            </tr>
        </table>
        <div style=""height: 40px;""></div>
    </div>
</body>
</html>";

    private static string htmlTemplateWithButton = @"<!DOCTYPE html>
<html lang=""ar"" dir=""rtl"">
<head>
    <meta charset=""UTF-8"">
    <meta name=""viewport"" content=""width=device-width, initial-scale=1.0"">
    <title>إعادة تعيين كلمة المرور</title>
    <style>
        @import url('https://fonts.googleapis.com/css2?family=Cairo:wght@400;600;700;900&display=swap');
    </style>
</head>
<body style=""margin: 0; padding: 0; background-color: #f3f4f6; font-family: 'Cairo', 'Segoe UI', Tahoma, Geneva, Verdana, sans-serif; direction: rtl;"">
    <div style=""background-color: #f3f4f6; padding: 40px 0;"">
        <table border=""0"" cellpadding=""0"" cellspacing=""0"" width=""100%"" style=""max-width: 600px; margin: 0 auto; background-color: #ffffff; border-radius: 8px; overflow: hidden; box-shadow: 0 4px 6px rgba(0,0,0,0.05);"">
            <tr>
                <td style=""padding: 30px 40px; background-color: #ffffff; border-bottom: 1px solid #f0f0f0; text-align: center;"">
                    {3}
                </td>
            </tr>
            <tr>
                <td style=""padding: 40px 40px 30px;"">
                    <h1 style=""margin: 0 0 20px; color: #111827; font-size: 24px; font-weight: 700; line-height: 1.3;"">
                        إعادة تعيين كلمة المرور
                    </h1>
                    <p style=""margin: 0 0 25px; color: #4b5563; font-size: 16px; line-height: 1.6;"">
                        لقد تلقينا طلباً لإعادة تعيين كلمة المرور الخاصة بحسابك في نظام Sila.
                        <br>
                        للمتابعة، يرجى الضغط على الزر أدناه لتعيين كلمة مرور جديدة:
                    </p>
                    <table border=""0"" cellpadding=""0"" cellspacing=""0"" width=""100%"" style=""margin-bottom: 30px;"">
                        <tr>
                            <td align=""center"">
                                <a href=""{2}"" target=""_blank"" style=""display: inline-block; padding: 16px 32px; background-color: #4f46e5; color: #ffffff; text-decoration: none; font-size: 16px; font-weight: 700; border-radius: 6px; box-shadow: 0 2px 4px rgba(79, 70, 229, 0.2);"">
                                    <span style=""color: #ffffff;"">إعادة تعيين كلمة المرور</span>
                                </a>
                            </td>
                        </tr>
                    </table>
                     <div style=""background-color: #f9fafb; border-radius: 6px; padding: 15px; margin-bottom: 30px;"">
                        <p style=""margin: 0 0 8px; color: #6b7280; font-size: 12px;"">
                            إذا كنت تواجه مشكلة في الزر أعلاه، انسخ الرابط التالي:
                        </p>
                        <p style=""margin: 0; font-size: 12px; word-break: break-all;"">
                            <a href=""{2}"" style=""color: #4f46e5; text-decoration: underline;"">{2}</a>
                        </p>
                    </div>
                    <p style=""margin: 0; color: #9ca3af; font-size: 14px; line-height: 1.5;"">
                        هذا الرابط صالح لمدة محدودة. إذا لم تقم بهذا الطلب، يمكنك تجاهل هذه الرسالة بأمان.
                    </p>
                </td>
            </tr>
            <tr>
                <td style=""background-color: #f9fafb; padding: 25px 40px; text-align: center; border-top: 1px solid #e5e7eb;"">
                    <p style=""margin: 0 0 10px; color: #6b7280; font-size: 14px;"">
                        © {1} نظام Sila لإدارة مشاريع التخرج. جميع الحقوق محفوظة.
                    </p>
                    <p style=""margin: 0; color: #9ca3af; font-size: 12px;"">
                        هذه رسالة آلية تم إرسالها من النظام، يرجى عدم الرد عليها مباشرة.
                    </p>
                </td>
            </tr>
        </table>
        <div style=""height: 40px;""></div>
    </div>
</body>
</html>";

    public static MimeMessage CreateEmailMessage(this Message message)
    {
        var emailMessage = new MimeMessage();
        emailMessage.From.Add(new MailboxAddress("Sila-System", message.From));
        emailMessage.To.AddRange(message.To);
        emailMessage.Subject = message.Subject;

        // 1. Create BodyBuilder
        var bodyBuilder = new BodyBuilder
        {
            HtmlBody = string.Format(
                htmlTemplate,
                message.Content,           // {0}: verification code
                DateTime.UtcNow.Year,      // {1}: year
                SilaLogoHeader             // {2}: Custom Logo Header
            )
        };

        // Removed manual Attachment logic for logo because we are using a robust external URL now.

        if (message.Attachments != null && message.Attachments.Any())
        {
            byte[] fileBytes;
            foreach (var attachment in message.Attachments)
            {
                using (var ms = new MemoryStream())
                {
                    attachment.CopyTo(ms);
                    fileBytes = ms.ToArray();
                }
                bodyBuilder.Attachments.Add(attachment.FileName, fileBytes, ContentType.Parse(attachment.ContentType));
            }
        }

        emailMessage.Body = bodyBuilder.ToMessageBody();
        return emailMessage;
    }
    
    public static MimeMessage CreateEmailMessage(this Message message, string url)
    {
        var emailMessage = new MimeMessage();
        emailMessage.From.Add(new MailboxAddress("Sila-System", message.From));
        emailMessage.To.AddRange(message.To);
        emailMessage.Subject = message.Subject;

        // 1. Create BodyBuilder
        var bodyBuilder = new BodyBuilder
        {
            HtmlBody = string.Format(
                htmlTemplateWithButton,
                message.Content,           // {0}: token/content
                DateTime.UtcNow.Year,      // {1}: year
                url,                       // {2}: reset link
                SilaLogoHeader             // {3}: Custom Logo Header
            )
          
        };

         // Removed manual Attachment logic for logo because we are using a robust external URL now.

        if (message.Attachments != null && message.Attachments.Any())
        {
            byte[] fileBytes;
            foreach (var attachment in message.Attachments)
            {
                using (var ms = new MemoryStream())
                {
                    attachment.CopyTo(ms);
                    fileBytes = ms.ToArray();
                }
                bodyBuilder.Attachments.Add(attachment.FileName, fileBytes, ContentType.Parse(attachment.ContentType));
            }
        }

        emailMessage.Body = bodyBuilder.ToMessageBody();
        return emailMessage;
    }
}
