using System;

namespace Sila.Domain.Common.Exceptions;

public sealed class BusinessRuleViolationException : DomainException
{
  
     public BusinessRuleViolationException(string ruleCode,string message)
        : base(ruleCode,message) { }
}
