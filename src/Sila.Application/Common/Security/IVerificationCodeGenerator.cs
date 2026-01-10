namespace Sila.Application.Common.Security;

public interface IVerificationCodeGenerator
{
    string Generate(int length = 6);
}