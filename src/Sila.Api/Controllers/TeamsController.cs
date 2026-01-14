using System.Security.Claims;
using MediatR;
using Microsoft.AspNetCore.Authorization;
using Microsoft.AspNetCore.Mvc;
using Sila.Api.Extensions;
using Sila.Application.Features.Projects.Teams.Commands.AcceptInvitation;
using Sila.Application.Features.Projects.Teams.Commands.ApproveJoinRequest;
using Sila.Application.Features.Projects.Teams.Commands.AssignLeader;
using Sila.Application.Features.Projects.Teams.Commands.AssignProjectToTeam;
using Sila.Application.Features.Projects.Teams.Commands.CreateJoinRequest;
using Sila.Application.Features.Projects.Teams.Commands.CreateTeam;
using Sila.Application.Features.Projects.Teams.Commands.InviteMember;
using Sila.Application.Features.Projects.Teams.Commands.LeaveTeam;
using Sila.Application.Features.Projects.Teams.Commands.RejectInvitation;
using Sila.Application.Features.Projects.Teams.Commands.RejectJoinRequest;
using Sila.Application.Features.Projects.Teams.Dtos;
using Sila.Application.Features.Projects.Teams.Queries.GetMyInvitations;
using Sila.Application.Features.Projects.Teams.Queries.GetMyTeams;
using Sila.Application.Features.Projects.Teams.Queries.GetTeamById;
using Sila.Application.Features.Projects.Teams.Queries.GetTeamByJoinLink;
using Sila.Application.Features.Projects.Teams.Queries.GetTeamJoinRequests;
using Sila.Application.Features.Projects.Teams.Commands.RemoveMember;
using Sila.Application.Features.Projects.Teams.Queries.GetTeamIncreaseRequests;
using Sila.Application.Features.Projects.Teams.Queries.GetPendingTeamIncreaseRequests;
using Sila.Application.Features.Projects.Teams.Commands.CreateTeamIncreaseRequest;
using Sila.Application.Features.Projects.Teams.Commands.ApproveTeamIncreaseRequest;
using Sila.Application.Features.Projects.Teams.Commands.RejectTeamIncreaseRequest;
using System.Security.Claims;
using Sila.Application.Features.Projects.Teams.Commands.LockTeam;
using Sila.Application.Features.Projects.Teams.Dtos;

namespace Sila.Api.Controllers;

[ApiController]
[Route("api/[controller]")]
[Authorize]
public class TeamsController : ControllerBase
{
    private readonly IMediator _mediator;

    public TeamsController(IMediator mediator)
    {
        _mediator = mediator;
    }

    [HttpGet("{id}")]
    [Authorize(Policy = "Permission:Teams.Read")]
    public async Task<ActionResult<TeamDto>> GetById(Guid id)
    {
        var result = await _mediator.Send(new GetTeamByIdQuery { Id = id });
        return result.ToActionResult();
    }

    [HttpGet("join/{joinLink}")]
    [Authorize(Policy = "Permission:Teams.Read")]
    public async Task<ActionResult<TeamDto>> GetByJoinLink(string joinLink)
    {
        var result = await _mediator.Send(new GetTeamByJoinLinkQuery { JoinLink = joinLink });
        return result.ToActionResult();
    }

    [HttpGet("my")]
    [Authorize(Policy = "Permission:Teams.Read")]
    public async Task<ActionResult<List<TeamDto>>> GetMyTeams()
    {
        // استخراج StudentId من JWT token
        var studentIdClaim = User.FindFirst("StudentId")?.Value;
        if (string.IsNullOrWhiteSpace(studentIdClaim) || !Guid.TryParse(studentIdClaim, out var studentId))
        {
            return Unauthorized(new { message = "Student ID not found in token. Only students can view their teams." });
        }

        var result = await _mediator.Send(new GetMyTeamsQuery { StudentId = studentId });
        return result.ToActionResult();
    }

    [HttpGet("my/invitations")]
    [Authorize(Policy = "Permission:Teams.Read")]
    public async Task<ActionResult<List<TeamInvitationDto>>> GetMyInvitations()
    {
        // استخراج StudentId من JWT token
        var studentIdClaim = User.FindFirst("StudentId")?.Value;
        if (string.IsNullOrWhiteSpace(studentIdClaim) || !Guid.TryParse(studentIdClaim, out var studentId))
        {
            return Unauthorized(new { message = "Student ID not found in token. Only students can view their invitations." });
        }

        var result = await _mediator.Send(new GetMyInvitationsQuery { StudentId = studentId });
        return result.ToActionResult();
    }

    [HttpGet("{id}/join-requests")]
    [Authorize(Policy = "Permission:Teams.Read")]
    public async Task<ActionResult<List<TeamJoinRequestDto>>> GetJoinRequests(Guid id)
    {
        var result = await _mediator.Send(new GetTeamJoinRequestsQuery { TeamId = id });
        return result.ToActionResult();
    }

    [HttpPost]
    [Authorize(Policy = "Permission:Teams.Create")]
    public async Task<ActionResult<Guid>> Create([FromBody] CreateTeamCommand command)
    {
        // استخراج StudentId من JWT token
        var studentIdClaim = User.FindFirst("StudentId")?.Value;
        if (string.IsNullOrWhiteSpace(studentIdClaim) || !Guid.TryParse(studentIdClaim, out var studentId))
        {
            return Unauthorized(new { message = "Student ID not found in token. Only students can create teams." });
        }

        // تعيين StudentId من المستخدم الحالي
        command.StudentId = studentId;

        var result = await _mediator.Send(command);
        return result.ToCreatedActionResult(nameof(GetById), id => new { id });
    }

    [HttpPut("{id}/assign-leader")]
    [Authorize(Policy = "Permission:Teams.AssignLeader")]
    public async Task<IActionResult> AssignLeader(Guid id, [FromBody] AssignLeaderCommand command)
    {
        if (id != command.TeamId)
        {
            return BadRequest(new { message = "ID mismatch" });
        }

        // استخراج StudentId من JWT token
        var studentIdClaim = User.FindFirst("StudentId")?.Value;
        if (string.IsNullOrWhiteSpace(studentIdClaim) || !Guid.TryParse(studentIdClaim, out var studentId))
        {
            return Unauthorized(new { message = "Student ID not found in token. Only students can assign leaders." });
        }

        command.RequestedByStudentId = studentId;

        var result = await _mediator.Send(command);
        return result.ToNoContentActionResult();
    }
    [HttpPut("{id}/lock-team")]
    [Authorize(Policy = "Permission:Teams.AssignLeader")]
    public async Task<IActionResult> LockTeam(Guid id, [FromBody] LockTeamCommand command)
    {
        if (id != command.TeamId)
        {
            return BadRequest(new { message = "ID mismatch" });
        }

        // استخراج StudentId من JWT token
        var studentIdClaim = User.FindFirst("StudentId")?.Value;
        if (string.IsNullOrWhiteSpace(studentIdClaim) || !Guid.TryParse(studentIdClaim, out var studentId))
        {
            return Unauthorized(new { message = "Student ID not found in token. Only students can assign leaders." });
        }

        command.RequestedByStudentId = studentId;

        var result = await _mediator.Send(command);
        return result.ToNoContentActionResult();
    }

    [HttpPost("{id}/invite")]
    [Authorize(Policy = "Permission:Teams.InviteMembers")]
    public async Task<IActionResult> InviteMember(Guid id, [FromBody] InviteMemberCommand command)
    {
        if (id != command.TeamId)
        {
            return BadRequest(new { message = "ID mismatch" });
        }

        // استخراج StudentId من JWT token
        var studentIdClaim = User.FindFirst("StudentId")?.Value;
        if (string.IsNullOrWhiteSpace(studentIdClaim) || !Guid.TryParse(studentIdClaim, out var studentId))
        {
            return Unauthorized(new { message = "Student ID not found in token. Only students can invite members." });
        }

        // تعيين StudentId للمستخدم الحالي (الذي يرسل الدعوة)
        command.InvitedByStudentId = studentId;

        var result = await _mediator.Send(command);
        return result.ToNoContentActionResult();
    }

    [HttpPost("{id}/join-request")]
    [Authorize(Policy = "Permission:Teams.JoinRequest")]
    public async Task<ActionResult<Guid>> CreateJoinRequest(Guid id, [FromBody] CreateJoinRequestCommand command)
    {
        if (id != command.TeamId)
        {
            return BadRequest(new { message = "ID mismatch" });
        }

        // استخراج StudentId من JWT token
        var studentIdClaim = User.FindFirst("StudentId")?.Value;
        if (string.IsNullOrWhiteSpace(studentIdClaim) || !Guid.TryParse(studentIdClaim, out var studentId))
        {
            return Unauthorized(new { message = "Student ID not found in token. Only students can create join requests." });
        }

        // تعيين StudentId من المستخدم الحالي
        command.StudentId = studentId;

        var requestId = await _mediator.Send(command);
        return CreatedAtAction(nameof(GetJoinRequests), new { id }, requestId);
    }

    [HttpPut("{id}/join-requests/{requestId}/approve")]
    [Authorize(Policy = "Permission:Teams.ApproveJoinRequest")]
    public async Task<IActionResult> ApproveJoinRequest(Guid id, Guid requestId, [FromBody] ApproveJoinRequestCommand command)
    {
        if (id != command.TeamId || requestId != command.RequestId)
        {
            return BadRequest(new { message = "ID mismatch" });
        }

        var result = await _mediator.Send(command);
        return result.ToNoContentActionResult();
    }

    [HttpPut("{id}/join-requests/{requestId}/reject")]
    [Authorize(Policy = "Permission:Teams.RejectJoinRequest")]
    public async Task<IActionResult> RejectJoinRequest(Guid id, Guid requestId, [FromBody] RejectJoinRequestCommand command)
    {
        if (id != command.TeamId || requestId != command.RequestId)
        {
            return BadRequest(new { message = "ID mismatch" });
        }

        var result = await _mediator.Send(command);
        return result.ToNoContentActionResult();
    }

    [HttpPost("invitations/{invitationId}/accept")]
    [Authorize(Policy = "Permission:Teams.AcceptInvitation")]
    public async Task<IActionResult> AcceptInvitation(Guid invitationId, [FromBody] AcceptInvitationCommand command)
    {
        if (invitationId != command.InvitationId)
        {
            return BadRequest(new { message = "ID mismatch" });
        }

        // استخراج StudentId من JWT token
        var studentIdClaim = User.FindFirst("StudentId")?.Value;
        if (string.IsNullOrWhiteSpace(studentIdClaim) || !Guid.TryParse(studentIdClaim, out var studentId))
        {
            return Unauthorized(new { message = "Student ID not found in token. Only students can accept invitations." });
        }

        // تعيين StudentId من المستخدم الحالي
        command.StudentId = studentId;

        var result = await _mediator.Send(command);
        return result.ToNoContentActionResult();
    }

    [HttpPost("invitations/{invitationId}/reject")]
    [Authorize(Policy = "Permission:Teams.RejectInvitation")]
    public async Task<IActionResult> RejectInvitation(Guid invitationId, [FromBody] RejectInvitationCommand command)
    {
        if (invitationId != command.InvitationId)
        {
            return BadRequest(new { message = "ID mismatch" });
        }

        // استخراج StudentId من JWT token
        var studentIdClaim = User.FindFirst("StudentId")?.Value;
        if (string.IsNullOrWhiteSpace(studentIdClaim) || !Guid.TryParse(studentIdClaim, out var studentId))
        {
            return Unauthorized(new { message = "Student ID not found in token. Only students can reject invitations." });
        }

        // تعيين StudentId من المستخدم الحالي
        command.StudentId = studentId;

        var result = await _mediator.Send(command);
        return result.ToNoContentActionResult();
    }

    [HttpDelete("{id}/members/{memberId}")]
    [Authorize(Policy = "Permission:Teams.LeaveTeam")]
    public async Task<IActionResult> LeaveTeam(Guid id, Guid memberId, [FromBody] LeaveTeamCommand command)
    {
        if (id != command.TeamId || memberId != command.MemberId)
        {
            return BadRequest(new { message = "ID mismatch" });
        }

        // استخراج StudentId من JWT token
        var studentIdClaim = User.FindFirst("StudentId")?.Value;
        if (string.IsNullOrWhiteSpace(studentIdClaim) || !Guid.TryParse(studentIdClaim, out var studentId))
        {
            return Unauthorized(new { message = "Student ID not found in token. Only students can leave teams." });
        }

        command.RequestedByStudentId = studentId;

        var result = await _mediator.Send(command);
        return result.ToNoContentActionResult();
      
    }

    [HttpDelete("{id}/members/remove/{memberId}")]
    [Authorize(Policy = "Permission:Teams.LeaveTeam")]
    // [Authorize(Policy = "Permission:Teams.RemoveMember")]
    public async Task<IActionResult> RemoveMember(Guid id, Guid memberId, [FromBody] RemoveMemberCommand command)
    {
        if (id != command.TeamId || memberId != command.MemberId)
        {
            return BadRequest(new { message = "ID mismatch" });
        }
        var studentIdClaim = User.FindFirst("StudentId")?.Value;
        if (string.IsNullOrWhiteSpace(studentIdClaim) || !Guid.TryParse(studentIdClaim, out var studentId))
        {
            return Unauthorized(new { message = "Student ID not found in token. Only students can remove members." });
        }

        command.RequestedByStudentId = studentId;

        var result = await _mediator.Send(command);
        return result.ToNoContentActionResult();
    }
    
    [HttpPut("{id}/assign-project")]
    [Authorize(Policy = "Permission:Teams.AssignProject")]
    public async Task<IActionResult> AssignProject(Guid id, [FromBody] AssignProjectToTeamCommand command)
    {
        if (id != command.TeamId)
        {
            return BadRequest(new { message = "ID mismatch" });
        }

        var result = await _mediator.Send(command);
        return result.ToNoContentActionResult();
    }

    [HttpPost("{teamId}/increase-requests")]
    [Authorize(Policy = "Permission:Teams.Create")]
    public async Task<ActionResult<Guid>> CreateIncreaseRequest(Guid teamId, [FromBody] CreateTeamIncreaseRequestCommand command)
    {
        if (teamId != command.TeamId)
        {
            return BadRequest(new { message = "Team ID mismatch" });
        }

        // Extract StudentId from JWT token
        var studentIdClaim = User.FindFirst("StudentId")?.Value;
        if (string.IsNullOrWhiteSpace(studentIdClaim) || !Guid.TryParse(studentIdClaim, out var studentId))
        {
            return Unauthorized(new { message = "Student ID not found in token. Only team members can create increase requests." });
        }

        command.StudentId = studentId;

        var result = await _mediator.Send(command);
        return result.ToCreatedActionResult(nameof(GetIncreaseRequests), id => new { teamId, requestId = id });
    }

    [HttpGet("{teamId}/increase-requests")]
    [Authorize(Policy = "Permission:Teams.Read")]
    public async Task<ActionResult<List<TeamIncreaseRequestDto>>> GetIncreaseRequests(Guid teamId)
    {
        var result = await _mediator.Send(new GetTeamIncreaseRequestsQuery { TeamId = teamId });
        return result.ToActionResult();
    }

    [HttpGet("requests/pending/{departmentId}")]
    [Authorize(Policy = "Permission:Departments.ManageTeamCapacity")]
    public async Task<ActionResult<List<TeamIncreaseRequestDto>>> GetPendingIncreaseRequestsForDepartment(Guid departmentId)
    {
        var result = await _mediator.Send(new GetPendingTeamIncreaseRequestsQuery { DepartmentId = departmentId });
        return result.ToActionResult();
    }

    [HttpPost("requests/{requestId}/approve")]
    [Authorize(Policy = "Permission:Teams.ApproveIncreaseRequest")]
    public async Task<IActionResult> ApproveIncreaseRequest(Guid requestId, [FromBody] ApproveTeamIncreaseRequestCommand command)
    {
        if (requestId != command.RequestId)
        {
            return BadRequest(new { message = "Request ID mismatch" });
        }

        // Extract StaffId from JWT token
        var staffIdClaim = User.FindFirst("StaffId")?.Value;
        if (string.IsNullOrWhiteSpace(staffIdClaim) || !Guid.TryParse(staffIdClaim, out var staffId))
        {
            return Unauthorized(new { message = "Staff ID not found in token. Only department heads can approve increase requests." });
        }

        command.StaffId = staffId;

        var result = await _mediator.Send(command);
        return result.ToNoContentActionResult();
    }

    [HttpPost("requests/{requestId}/reject")]
    [Authorize(Policy = "Permission:Teams.RejectIncreaseRequest")]
    public async Task<IActionResult> RejectIncreaseRequest(Guid requestId, [FromBody] RejectTeamIncreaseRequestCommand command)
    {
        if (requestId != command.RequestId)
        {
            return BadRequest(new { message = "Request ID mismatch" });
        }

        // Extract StaffId from JWT token
        var staffIdClaim = User.FindFirst("StaffId")?.Value;
        if (string.IsNullOrWhiteSpace(staffIdClaim) || !Guid.TryParse(staffIdClaim, out var staffId))
        {
            return Unauthorized(new { message = "Staff ID not found in token. Only department heads can reject increase requests." });
        }

        command.StaffId = staffId;

        var result = await _mediator.Send(command);
        return result.ToNoContentActionResult();
    }
}

