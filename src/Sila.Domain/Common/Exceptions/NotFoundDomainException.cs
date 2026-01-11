using System;

namespace Sila.Domain.Common.Exceptions;

public sealed class NotFoundDomainException : DomainException
{
    public NotFoundDomainException(string entity, object id)
        : base("DomainSystem.NotFound", $"{entity} with id '{id}' was not found."){}
}
