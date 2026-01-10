using Sila.Domain.SharedKernel;

namespace Sila.Application.Common.Interfaces;

public interface IApplicationEventService
{
    void Publish(IDomainEvent applicationEvent);     
}