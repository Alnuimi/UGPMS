using System;
using Sila.Domain.Common.Exceptions;

namespace Sila.Domain.Projects.Exceptions;

internal sealed class GraduationProjectCodes{
public const string CodeValidation = "GraduationProject.Validate";
} 
public sealed class InvalidProjectException : DomainException
{
    public InvalidProjectException(string code, string filedName )
        : base(code,$"Project {filedName} cannot be null.") { }
}



public sealed class ProjectOwnerRequiredException : DomainException
{
    public ProjectOwnerRequiredException(string code)
        : base(code,"Either Team or Student must be assigned to the project.") { }
}

public sealed class ProjectAlreadyAssignedTeam : DomainException
{
    public ProjectAlreadyAssignedTeam(string code)
            :base(code, "Project is already assigned to a team"){}
}



