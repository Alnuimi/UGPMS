namespace Sila.Application.Features.SystemHealth.Abstractions;

public interface IResponseTimeStore
{
    void Record(long ms);
    int GetAverage();
    void Clear();
}