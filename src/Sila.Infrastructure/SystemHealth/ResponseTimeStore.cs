using Microsoft.Extensions.Caching.Memory;
using System.Collections.Concurrent;
using Sila.Application.Common.Caching;
using Sila.Application.Features.SystemHealth.Abstractions;

namespace Sila.Infrastructure.SystemHealth;

internal sealed class ResponseTimeStore : IResponseTimeStore 
{
    private const string SamplesKey = "SystemHealth:ResponseTime:Samples";
    private const int MaxSamples = 1000; // Increased from 100 to keep more history
    private readonly ICacheService _cache;
    private readonly object _lock = new();
    
    public ResponseTimeStore(ICacheService cache)
    {
        _cache = cache;
    }
    
    public void Record(long ms)
    {
        // Only record valid response times (positive and reasonable)
        if (ms < 0 || ms > 300000) // Max 5 minutes
            return;
        
        lock (_lock)
        {
            var samples = GetSamples();
            samples.Enqueue(ms);
            
            // Keep only the most recent samples
            while (samples.Count > MaxSamples)
            {
                samples.TryDequeue(out _);
            }
            
            // Update cache with modified queue (ConcurrentQueue is thread-safe, but we lock for consistency)
            _cache.Set(SamplesKey, samples);
        }
    }

    public int GetAverage()
    {
        lock (_lock)
        {
            var samples = GetSamples();
            
            if (samples.Count == 0)
                return 0;

            // Calculate average from all samples in the queue
            // This gives us a rolling average of the last MaxSamples requests
            var samplesArray = samples.ToArray();
            return (int)Math.Round(samplesArray.Average());
        }
    }

    public void Clear()
    {
        lock (_lock)
        {
            _cache.Remove(SamplesKey);
        }
    }

    private ConcurrentQueue<long> GetSamples()
    {
        ConcurrentQueue<long>? samples = _cache.Get<ConcurrentQueue<long>>(SamplesKey);
        // if (!_cache.TryGetValue(SamplesKey, out ConcurrentQueue<long>? samples) || samples == null)
        // {
        //     samples = new ConcurrentQueue<long>();
        //     _cache.Set(SamplesKey, samples);
        // }
        return samples ??  new ConcurrentQueue<long>();;
    }
}