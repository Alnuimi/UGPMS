using System;
using Sila.Domain.Common.Exceptions;

namespace Sila.Domain.Projects.Exceptions;

internal sealed class GraduationProjectCodes{
public const string CodeValidation = "GraduationProject.Validate";
} 
public sealed class InvalidProjectException(string code, string filedName)
    : DomainException(code, $"Project {filedName} cannot be null.");



public sealed class ProjectOwnerRequiredException(string code)
    : DomainException(code, "Either Team or Student must be assigned to the project.");

public sealed class ProjectAlreadyAssignedTeam(string code)
    : DomainException(code, "Project is already assigned to a team");

public sealed class ProjectCanNotChangeStatusException(string message)
    : DomainException("GraduationProject.Status.Transition.Invalid", message);

public sealed class ProjectAlreadyExistsSupervisor()
    : DomainException("ProposeSupervisor.AlreadyExists", "Supervisor already assigned to this project");

public sealed class ProjectSupervisorNotFound(Guid id)
    : NotFoundDomainException("Supervisor", id);

