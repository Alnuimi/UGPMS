using MediatR;
using Microsoft.AspNetCore.Mvc;
using Sila.Api.Extensions;
using Sila.Application.Features.Projects.Teams.Commands.AcceptInvitation;
using Sila.Application.Features.Projects.Teams.Commands.ApproveJoinRequest;
using Sila.Application.Features.Projects.Teams.Commands.AssignProjectToTeam;
using Sila.Application.Features.Projects.Teams.Commands.CreateJoinRequest;
using Sila.Application.Features.Projects.Teams.Commands.CreateTeam;
using Sila.Application.Features.Projects.Teams.Commands.InviteMember;
using Sila.Application.Features.Projects.Teams.Commands.LeaveTeam;
using Sila.Application.Features.Projects.Teams.Commands.RejectInvitation;
using Sila.Application.Features.Projects.Teams.Commands.RejectJoinRequest;
using Sila.Application.Features.Projects.Teams.Dtos;
using Sila.Application.Features.Projects.Teams.Queries.GetMyTeams;
using Sila.Application.Features.Projects.Teams.Queries.GetTeamById;
using Sila.Application.Features.Projects.Teams.Queries.GetTeamByJoinLink;
using Sila.Application.Features.Projects.Teams.Queries.GetTeamJoinRequests;

namespace Sila.Api.Controllers;

[ApiController]
[Route("api/[controller]")]
public class TeamsController : ControllerBase
{
    private readonly IMediator _mediator;

    public TeamsController(IMediator mediator)
    {
        _mediator = mediator;
    }

    [HttpGet("{id}")]
    public async Task<ActionResult<TeamDto>> GetById(Guid id)
    {
        var result = await _mediator.Send(new GetTeamByIdQuery { Id = id });
        return result.ToActionResult();
    }

    [HttpGet("join/{joinLink}")]
    public async Task<ActionResult<TeamDto>> GetByJoinLink(string joinLink)
    {
        var result = await _mediator.Send(new GetTeamByJoinLinkQuery { JoinLink = joinLink });
        return result.ToActionResult();
    }

    [HttpGet("my/{studentId}")]
    public async Task<ActionResult<List<TeamDto>>> GetMyTeams(Guid studentId)
    {
        var result = await _mediator.Send(new GetMyTeamsQuery { StudentId = studentId });
        return result.ToActionResult();
    }

    [HttpGet("{id}/join-requests")]
    public async Task<ActionResult<List<TeamJoinRequestDto>>> GetJoinRequests(Guid id)
    {
        var result = await _mediator.Send(new GetTeamJoinRequestsQuery { TeamId = id });
        return result.ToActionResult();
    }

    [HttpPost]
    public async Task<ActionResult<Guid>> Create([FromBody] CreateTeamCommand command)
    {
        var result = await _mediator.Send(command);
        return result.ToCreatedActionResult(nameof(GetById), id => new { id });
    }

    [HttpPost("{id}/invite")]
    public async Task<IActionResult> InviteMember(Guid id, [FromBody] InviteMemberCommand command)
    {
        if (id != command.TeamId)
        {
            return BadRequest(new { message = "ID mismatch" });
        }

        await _mediator.Send(command);
        return NoContent();
    }

    [HttpPost("{id}/join-request")]
    public async Task<ActionResult<Guid>> CreateJoinRequest(Guid id, [FromBody] CreateJoinRequestCommand command)
    {
        if (id != command.TeamId)
        {
            return BadRequest(new { message = "ID mismatch" });
        }

        var requestId = await _mediator.Send(command);
        return CreatedAtAction(nameof(GetJoinRequests), new { id }, requestId);
    }

    [HttpPut("{id}/join-requests/{requestId}/approve")]
    public async Task<IActionResult> ApproveJoinRequest(Guid id, Guid requestId, [FromBody] ApproveJoinRequestCommand command)
    {
        if (id != command.TeamId || requestId != command.RequestId)
        {
            return BadRequest(new { message = "ID mismatch" });
        }

        await _mediator.Send(command);
        return NoContent();
    }

    [HttpPut("{id}/join-requests/{requestId}/reject")]
    public async Task<IActionResult> RejectJoinRequest(Guid id, Guid requestId, [FromBody] RejectJoinRequestCommand command)
    {
        if (id != command.TeamId || requestId != command.RequestId)
        {
            return BadRequest(new { message = "ID mismatch" });
        }

        await _mediator.Send(command);
        return NoContent();
    }

    [HttpPost("invitations/{invitationId}/accept")]
    public async Task<IActionResult> AcceptInvitation(Guid invitationId, [FromBody] AcceptInvitationCommand command)
    {
        if (invitationId != command.InvitationId)
        {
            return BadRequest(new { message = "ID mismatch" });
        }

        await _mediator.Send(command);
        return NoContent();
    }

    [HttpPost("invitations/{invitationId}/reject")]
    public async Task<IActionResult> RejectInvitation(Guid invitationId, [FromBody] RejectInvitationCommand command)
    {
        if (invitationId != command.InvitationId)
        {
            return BadRequest(new { message = "ID mismatch" });
        }

        await _mediator.Send(command);
        return NoContent();
    }

    [HttpDelete("{id}/members/{memberId}")]
    public async Task<IActionResult> LeaveTeam(Guid id, Guid memberId, [FromBody] LeaveTeamCommand command)
    {
        if (id != command.TeamId || memberId != command.MemberId)
        {
            return BadRequest(new { message = "ID mismatch" });
        }

        await _mediator.Send(command);
        return NoContent();
    }

    [HttpPut("{id}/assign-project")]
    public async Task<IActionResult> AssignProject(Guid id, [FromBody] AssignProjectToTeamCommand command)
    {
        if (id != command.TeamId)
        {
            return BadRequest(new { message = "ID mismatch" });
        }

        await _mediator.Send(command);
        return NoContent();
    }
}

