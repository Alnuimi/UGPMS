using Sila.Application.Common.Interfaces;
using Sila.Domain.SharedKernel;

namespace Sila.Infrastructure.Persistence.Services;

internal sealed class ApplicationEventService : IApplicationEventService
{
    private readonly ApplicationDbContext _context;

    public ApplicationEventService(ApplicationDbContext context)
    {
        _context = context;
    }   

    public void Publish(IDomainEvent applicationEvent)
    {
        _context.AddApplicationEvent(applicationEvent);
    }
}