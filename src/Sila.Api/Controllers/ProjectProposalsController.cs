using MediatR;
using Microsoft.AspNetCore.Authorization;
using Microsoft.AspNetCore.Mvc;
using Sila.Api.Extensions;
using Sila.Application.Features.Projects.ProjectProposals.Commands.ApproveProposal;
using Sila.Application.Features.Projects.ProjectProposals.Commands.AssignProposalToTeam;
using Sila.Application.Features.Projects.ProjectProposals.Commands.CreateGeneralProposal;
using Sila.Application.Features.Projects.ProjectProposals.Commands.CreateTeamProposal;
using Sila.Application.Features.Projects.ProjectProposals.Commands.RejectProposal;
using Sila.Application.Features.Projects.ProjectProposals.Commands.SelectProposal;
using Sila.Application.Features.Projects.ProjectProposals.Commands.SubmitProposalToDepartmentHead;
using Sila.Application.Features.Projects.ProjectProposals.Commands.UpdateProposal;
using Sila.Application.Features.Projects.ProjectProposals.Dtos;
using Sila.Application.Features.Projects.ProjectProposals.Queries.GetAllProposals;
using Sila.Application.Features.Projects.ProjectProposals.Queries.GetGeneralProposals;
using Sila.Application.Features.Projects.ProjectProposals.Queries.GetProposalById;
using Sila.Application.Features.Projects.ProjectProposals.Queries.GetSubmittedProposalsForDepartmentHead;
using Microsoft.AspNetCore.Authorization;

namespace Sila.Api.Controllers;

[ApiController]
[Route("api/[controller]")]
[Authorize]
public class ProjectProposalsController : ControllerBase
{
    private readonly IMediator _mediator;

    public ProjectProposalsController(IMediator mediator)
    {
        _mediator = mediator;
    }

    [HttpGet]
    [Authorize(Policy = "Permission:Proposals.Read")] // Required to extract StudentId/StaffId from JWT token (if user is authenticated)
    public async Task<ActionResult<List<ProjectProposalDto>>> GetAll()
    {
        var query = new GetAllProposalsQuery();
        
        // استخراج StudentId من JWT token (إذا كان المستخدم طالب)
        var studentIdClaim = User.FindFirst("StudentId")?.Value;
        if (!string.IsNullOrWhiteSpace(studentIdClaim) && Guid.TryParse(studentIdClaim, out var studentId))
        {
            query.StudentId = studentId;
        }
        
        // استخراج StaffId من JWT token (إذا كان المستخدم عضو هيئة تدريس)
        var staffIdClaim = User.FindFirst("StaffId")?.Value;
        if (!string.IsNullOrWhiteSpace(staffIdClaim) && Guid.TryParse(staffIdClaim, out var staffId))
        {
            query.StaffId = staffId;
        }
        
        // إذا لم يكن StudentId أو StaffId موجوداً، سيتم عرض الاقتراحات العامة فقط
        
        var result = await _mediator.Send(query);
        return result.ToActionResult();
    }

    [HttpGet("general")]
    [Authorize(Policy = "Permission:Proposals.Read")]
    public async Task<ActionResult<List<ProjectProposalDto>>> GetGeneral()
    {
        var result = await _mediator.Send(new GetGeneralProposalsQuery());
        return result.ToActionResult();
    }

    [HttpGet("{id}")]
    public async Task<ActionResult<ProjectProposalDto>> GetById(Guid id)
    {
        var result = await _mediator.Send(new GetProposalByIdQuery { Id = id });
        return result.ToActionResult();
    }

    [HttpPost("general")]
    [Authorize(Policy = "Permission:Proposals.Create")]
    public async Task<ActionResult<Guid>> CreateGeneral([FromBody] CreateGeneralProposalCommand command)
    {
        // استخراج StaffId من JWT Token
        var staffIdClaim = User.FindFirst("StaffId")?.Value;
        if (string.IsNullOrWhiteSpace(staffIdClaim) || !Guid.TryParse(staffIdClaim, out var staffId))
        {
            return BadRequest(new { message = "User is not a staff member or StaffId not found in token" });
        }
        
        // تعيين StaffId تلقائياً في Command
        command.ProposedByStaffId = staffId;
        
        var result = await _mediator.Send(command);
        return result.ToCreatedActionResult(nameof(GetById), id => new { id });
    }

    [HttpPost("team")]
    [Authorize(Policy = "Permission:Proposals.Create")]
    public async Task<ActionResult<Guid>> CreateTeam([FromBody] CreateTeamProposalCommand command)
    {
        // استخراج StudentId من JWT Token
        var studentIdClaim = User.FindFirst("StudentId")?.Value;
        if (string.IsNullOrWhiteSpace(studentIdClaim) || !Guid.TryParse(studentIdClaim, out var studentId))
        {
            return BadRequest(new { message = "User is not a student or StudentId not found in token" });
        }
        
        // تعيين StudentId تلقائياً في Command
        command.ProposedByStudentId = studentId;
        
        var result = await _mediator.Send(command);
        return result.ToCreatedActionResult(nameof(GetById), id => new { id });
    }

    [HttpPut("{id}")]
    [Authorize(Policy = "Permission:Proposals.Update")]
    public async Task<IActionResult> Update(Guid id, [FromBody] UpdateProposalCommand command)
    {
        if (id != command.Id)
        {
            return BadRequest(new { message = "ID mismatch" });
        }

        var result = await _mediator.Send(command);
        return result.ToNoContentActionResult();
    }

    [HttpPut("{id}/assign")]
    [Authorize(Policy = "Permission:Proposals.Assign")]
    public async Task<IActionResult> AssignToTeam(Guid id, [FromBody] AssignProposalToTeamCommand command)
    {
        if (id != command.ProposalId)
        {
            return BadRequest(new { message = "ID mismatch" });
        }

        var result = await _mediator.Send(command);
        return result.ToNoContentActionResult();
    }

    [HttpPut("{id}/select")]
    [Authorize(Policy = "Permission:Proposals.Select")]
    public async Task<IActionResult> Select(Guid id, [FromBody] SelectProposalCommand command)
    {
        if (id != command.ProposalId)
        {
            return BadRequest(new { message = "ID mismatch" });
        }

        var result = await _mediator.Send(command);
        return result.ToNoContentActionResult();
    }

    [HttpPost("{id}/submit")]
    [Authorize(Policy = "Permission:Proposals.SubmitToDepartmentHead")]
    public async Task<IActionResult> SubmitToDepartmentHead(Guid id)
    {
        var result = await _mediator.Send(new SubmitProposalToDepartmentHeadCommand { ProposalId = id });
        return result.ToNoContentActionResult();
    }

    [HttpPost("{id}/approve")]
    [Authorize(Policy = "Permission:Proposals.Approve")]
    public async Task<IActionResult> Approve(Guid id, [FromBody] ApproveProposalCommand command)
    {
        if (id != command.ProposalId)
        {
            return BadRequest(new { message = "ID mismatch" });
        }

        // استخراج StaffId من JWT Token تلقائياً
        var staffIdClaim = User.FindFirst("StaffId")?.Value;
        if (string.IsNullOrWhiteSpace(staffIdClaim) || !Guid.TryParse(staffIdClaim, out var staffId))
        {
            return BadRequest(new { message = "User is not a staff member or StaffId not found in token" });
        }

        // تعيين DepartmentHeadId تلقائياً في Command
        command.DepartmentHeadId = staffId;

        var result = await _mediator.Send(command);
        return result.ToNoContentActionResult();
    }

    [HttpPost("{id}/reject")]
    [Authorize(Policy = "Permission:Proposals.Reject")]
    public async Task<IActionResult> Reject(Guid id, [FromBody] RejectProposalCommand command)
    {
        if (id != command.ProposalId)
        {
            return BadRequest(new { message = "ID mismatch" });
        }

        // استخراج StaffId من JWT Token تلقائياً
        var staffIdClaim = User.FindFirst("StaffId")?.Value;
        if (string.IsNullOrWhiteSpace(staffIdClaim) || !Guid.TryParse(staffIdClaim, out var staffId))
        {
            return BadRequest(new { message = "User is not a staff member or StaffId not found in token" });
        }

        // تعيين DepartmentHeadId تلقائياً في Command
        command.DepartmentHeadId = staffId;

        var result = await _mediator.Send(command);
        return result.ToNoContentActionResult();
    }

    [HttpGet("submitted-for-department-head")]
    [Authorize(Policy = "Permission:Proposals.Read")]
    public async Task<ActionResult<List<ProjectProposalDto>>> GetSubmittedForDepartmentHead()
    {
        // استخراج StaffId من JWT Token
        var staffIdClaim = User.FindFirst("StaffId")?.Value;
        if (string.IsNullOrWhiteSpace(staffIdClaim) || !Guid.TryParse(staffIdClaim, out var staffId) || staffId == Guid.Empty)
        {
            return BadRequest(new { message = "User is not a staff member or StaffId not found in token" });
        }

        var query = new GetSubmittedProposalsForDepartmentHeadQuery { DepartmentHeadStaffId = staffId };
        var result = await _mediator.Send(query);
        return result.ToActionResult();
    }
}

