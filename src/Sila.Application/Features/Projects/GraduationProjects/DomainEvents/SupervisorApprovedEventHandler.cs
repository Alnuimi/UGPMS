using MediatR;
using Sila.Application.Features.Identity.Users.Commands.AssignRole;
using Sila.Domain.Identity.Repositories;
using Sila.Domain.Projects.DomainEvents;

namespace Sila.Application.Features.Projects.GraduationProjects.DomainEvents;

/// <summary>
/// Handles SupervisorApprovedEvent to grant Supervisor role to the approved supervisor
/// </summary>
internal sealed class SupervisorApprovedEventHandler 
    : INotificationHandler<SupervisorApprovedEvent>
{
    private readonly IMediator _mediator;
    private readonly IUserRepository _userRepository;
    private readonly IRoleRepository _roleRepository;

    public SupervisorApprovedEventHandler(
        IMediator mediator,
        IUserRepository userRepository,
        IRoleRepository roleRepository)
    {
        _mediator = mediator;
        _userRepository = userRepository;
        _roleRepository = roleRepository;
    }

    public async Task Handle(SupervisorApprovedEvent notification, CancellationToken cancellationToken)
    {
        // Get the Supervisor role first
        var supervisorRole = await _roleRepository.GetByNameAsync("Supervisor", cancellationToken);
        if (supervisorRole == null)
        {
            // Log warning: Supervisor role not found
            return;
        }

        // Get UserId only (without tracking) to avoid conflicts
        var supervisorUserId = await _userRepository.GetUserIdByStaffIdAsync(
            notification.SupervisorStaffId, 
            cancellationToken);
        
        if (supervisorUserId == null)
        {
            // Log warning: Supervisor user not found
            // For now, we'll silently return as this is a side effect
            return;
        }

        // Grant Supervisor role using AssignRoleCommand via MediatR
        // AssignRoleCommandHandler will:
        // 1. Fetch the user fresh (avoiding tracking conflicts)
        // 2. Check if user already has the role
        // 3. Assign the role if not already assigned
        await _mediator.Send(new AssignRoleCommand
        {
            UserId = supervisorUserId.Value,
            RoleId = supervisorRole.Id
        }, cancellationToken);
    }
}

