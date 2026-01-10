using MimeKit;

namespace Sila.Infrastructure.Email;

internal static class MessageSetup
{
    private static string  htmlTemplate = @"<!DOCTYPE html>
<html lang=""ar"" dir=""rtl"">
<head>
    <meta charset=""UTF-8"">
    <meta name=""viewport"" content=""width=device-width, initial-scale=1.0"">
    <title>تحقق من حسابك - Sila</title>
    <style>
        @media only screen and (max-width: 600px) {{
            .email-container {{
                width: 100% !important;
                max-width: 100% !important;
            }}
            .content-padding {{
                padding: 30px 20px !important;
            }}
            .header-padding {{
                padding: 30px 20px !important;
            }}
            .code-box {{
                padding: 25px 15px !important;
            }}
            .code-text {{
                font-size: 36px !important;
                letter-spacing: 6px !important;
            }}
            .main-title {{
                font-size: 28px !important;
            }}
            .welcome-title {{
                font-size: 20px !important;
            }}
            .outer-padding {{
                padding: 20px 10px !important;
            }}
        }}
    </style>
</head>
<body style=""margin: 0; padding: 0; font-family: 'Segoe UI', Tahoma, Geneva, Verdana, sans-serif; background-color: #f4f7fa; direction: rtl;"">
    <table width=""100%"" cellpadding=""0"" cellspacing=""0"" border=""0"" style=""background-color: #f4f7fa; padding: 40px 20px;"" class=""outer-padding"">
        <tr>
            <td align=""center"">
                <table width=""600"" cellpadding=""0"" cellspacing=""0"" border=""0"" style=""background-color: #ffffff; border-radius: 12px; box-shadow: 0 4px 12px rgba(0,0,0,0.1); overflow: hidden; max-width: 600px;"" class=""email-container"">
                    
                    <!-- Header -->
                    <tr>
                        <td style=""background: linear-gradient(135deg, #667eea 0%, #764ba2 100%); padding: 40px 30px; text-align: center;"" class=""header-padding"">
                            <h1 style=""margin: 0; color: #ffffff; font-size: 32px; font-weight: 700; letter-spacing: 2px;"" class=""main-title"">
                                 Sila <span style=""font-weight:normal;"">| صِلَة</span>
                            </h1>
                            <p style=""margin: 10px 0 0 0; color: #e0e7ff; font-size: 14px;"">
                                نظام إدارة مشاريع التخرج
                            </p>
                        </td>
                    </tr>
                    
                    <!-- Content -->
                    <tr>
                        <td style=""padding: 50px 40px;"" class=""content-padding"">
                            <h2 style=""margin: 0 0 20px 0; color: #2d3748; font-size: 24px; font-weight: 600;"" class=""welcome-title"">
                                مرحباً بك! 🎉
                            </h2>
                            
                            <p style=""margin: 0 0 25px 0; color: #4a5568; font-size: 16px; line-height: 1.6;"">
                                شكراً لتسجيلك في نظام <strong>Sila</strong>. لإكمال إنشاء حسابك وبدء إدارة مشاريع التخرج، يرجى استخدام رمز التحقق التالي:
                            </p>
                            
                            <!-- Verification Code Box -->
                            <table width=""100%"" cellpadding=""0"" cellspacing=""0"" border=""0"" style=""margin: 30px 0;"">
                                <tr>
                                    <td align=""center"" style=""background: linear-gradient(135deg, #667eea15 0%, #764ba215 100%); border: 2px dashed #667eea; border-radius: 10px; padding: 30px;"" class=""code-box"">
                                        <p style=""margin: 0 0 10px 0; color: #4a5568; font-size: 14px; font-weight: 500;"">
                                            رمز التحقق الخاص بك
                                        </p>
                                        <div style=""font-size: 42px; font-weight: 700; color: #667eea; letter-spacing: 8px; font-family: 'Courier New', monospace;"" class=""code-text"">
                                            {0}
                                        </div>
                                    </td>
                                </tr>
                            </table>
                            
                            <!-- Important Info -->
                            <table width=""100%"" cellpadding=""0"" cellspacing=""0"" border=""0"" style=""margin: 25px 0; background-color: #fffbeb; border-right: 4px solid #f59e0b; border-radius: 6px;"">
                                <tr>
                                    <td style=""padding: 20px;"">
                                        <p style=""margin: 0; color: #92400e; font-size: 14px; line-height: 1.5;"">
                                            <strong>⏰ مهم:</strong> هذا الرمز صالح لمدة <strong>10 دقيقة</strong> فقط. إذا لم تطلب هذا الرمز، يرجى تجاهل هذه الرسالة.
                                        </p>
                                    </td>
                                </tr>
                            </table>
                            
                            <p style=""margin: 25px 0 0 0; color: #718096; font-size: 14px; line-height: 1.6;"">
                                بمجرد التحقق من حسابك، ستتمكن من:
                            </p>
                            
                            <table width=""100%"" cellpadding=""0"" cellspacing=""0"" border=""0"" style=""margin: 15px 0;"">
                                <tr>
                                    <td style=""padding: 8px 0;"">
                                        <span style=""color: #667eea; font-size: 18px; margin-left: 10px;"">✓</span>
                                        <span style=""color: #4a5568; font-size: 15px;"">إدارة مشاريع التخرج بسهولة</span>
                                    </td>
                                </tr>
                                <tr>
                                    <td style=""padding: 8px 0;"">
                                        <span style=""color: #667eea; font-size: 18px; margin-left: 10px;"">✓</span>
                                        <span style=""color: #4a5568; font-size: 15px;"">التعاون مع الفريق والمشرفين</span>
                                    </td>
                                </tr>
                                <tr>
                                    <td style=""padding: 8px 0;"">
                                        <span style=""color: #667eea; font-size: 18px; margin-left: 10px;"">✓</span>
                                        <span style=""color: #4a5568; font-size: 15px;"">متابعة تقدم المشروع ومواعيد التسليم</span>
                                    </td>
                                </tr>
                            </table>
                        </td>
                    </tr>
                    
                    <!-- Support Section -->
                    <tr>
                        <td style=""padding: 0 40px 40px 40px;"" class=""content-padding"">
                            <table width=""100%"" cellpadding=""0"" cellspacing=""0"" border=""0"" style=""background-color: #f7fafc; border-radius: 8px; padding: 20px;"">
                                <tr>
                                    <td>
                                        <p style=""margin: 0 0 10px 0; color: #4a5568; font-size: 14px; font-weight: 600;"">
                                            هل تحتاج إلى مساعدة؟
                                        </p>
                                        <p style=""margin: 0; color: #718096; font-size: 13px; line-height: 1.5;"">
                                            إذا واجهت أي مشكلة في التحقق من حسابك، لا تتردد في التواصل مع فريق الدعم الفني على
                                            <a href=""mailto:support@sila.edu"" style=""color: #667eea; text-decoration: none;"">support@sila.edu</a>
                                        </p>
                                    </td>
                                </tr>
                            </table>
                        </td>
                    </tr>
                    
                    <!-- Footer -->
                    <tr>
                        <td style=""background-color: #2d3748; padding: 30px; text-align: center;"">
                            <p style=""margin: 0 0 10px 0; color: #a0aec0; font-size: 13px;"">
                                © {1} نظام Sila - جميع الحقوق محفوظة
                            </p>
                            <p style=""margin: 0; color: #718096; font-size: 12px;"">
                                هذه رسالة آلية، يرجى عدم الرد عليها
                            </p>
                        </td>
                    </tr>
                    
                </table>
            </td>
        </tr>
    </table>
</body>
</html>";

    public static MimeMessage CreateEmailMessage(this Message message)
    {
        var emailMessage = new MimeMessage();
        emailMessage.From.Add(new MailboxAddress("Sila-System",message.From));
        emailMessage.To.AddRange(message.To);
        emailMessage.Subject = message.Subject;

        // var bodyBuilder = new BodyBuilder { HtmlBody = string.Format("<h2 style='color:red;'>{0}</h2>", message.Content) };
        var bodyBuilder = new BodyBuilder
        {
            HtmlBody = string.Format(
                htmlTemplate,
                message.Content,           // رمز التحقق
                DateTime.UtcNow.Year       // السنة
            )
        };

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