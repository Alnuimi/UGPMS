using System.Collections.Concurrent;
using Sila.Application.Features.SystemHealth.Abstractions;

namespace Sila.Infrastructure.SystemHealth;

internal sealed class ResponseTimeStore : IResponseTimeStore 
{
    private readonly ConcurrentQueue<long> _samples = new();   
    public void Record(long ms)
    {
        _samples.Enqueue(ms);
        if (_samples.Count > 100)
            _samples.TryDequeue(out _);
    }

    public int GetAverage()
    {
        return _samples.Count == 0
            ? 0
            : (int)_samples.Average();
    }
}