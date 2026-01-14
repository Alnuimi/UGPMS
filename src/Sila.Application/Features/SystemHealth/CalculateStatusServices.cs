namespace Sila.Application.Features.SystemHealth;

public static class CalculateStatusServices
{
    public static string CalculateStatus(
        int criticalErrors,
        int responseTime)
    {
        if (criticalErrors > 0)
            return "Degraded";

        if (responseTime > 2000)
            return "Degraded";

        return "Online";
    }
}