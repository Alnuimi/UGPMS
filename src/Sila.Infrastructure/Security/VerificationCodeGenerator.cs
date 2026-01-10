using System.Security.Cryptography;
using Sila.Application.Common.Security;

namespace Sila.Infrastructure.Security;

internal sealed class VerificationCodeGenerator : IVerificationCodeGenerator
{
    public string Generate(int length = 6)
    {
        var bytes = RandomNumberGenerator.GetBytes(length);
        var digits = new char[length];

        for (int i = 0; i < length; i++)
        {
            digits[i] = (char)('0' + (bytes[i] % 10));
        }

        // لا يبدأ بصفر
        if (digits[0] == '0')
        {
            digits[0] = (char)('1' + (bytes[0] % 9));
        }

        return new string(digits);
    }
}