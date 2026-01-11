using System;

namespace Sila.Domain.Common.Exceptions;

public  class NotFoundDomainException(string entity, object id)
    : DomainException("DomainSystem.NotFound", $"{entity} with id '{id}' was not found.");
