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

namespace Sila.Api.Controllers;

[ApiController]
[Route("api/[controller]")]
public class ProjectProposalsController : ControllerBase
{
    private readonly IMediator _mediator;

    public ProjectProposalsController(IMediator mediator)
    {
        _mediator = mediator;
    }

    [HttpGet]
    [Authorize] // Required to extract StudentId from JWT token (if user is authenticated)
    public async Task<ActionResult<List<ProjectProposalDto>>> GetAll()
    {
        var query = new GetAllProposalsQuery();
        
        // استخراج StudentId من JWT token (اختياري - إذا كان المستخدم طالب)
        var studentIdClaim = User.FindFirst("StudentId")?.Value;
        if (!string.IsNullOrWhiteSpace(studentIdClaim) && Guid.TryParse(studentIdClaim, out var studentId))
        {
            query.StudentId = studentId;
        }
        // إذا لم يكن StudentId موجوداً (مستخدم غير طالب أو غير مسجل)، سيتم عرض الاقتراحات العامة فقط
        
        var result = await _mediator.Send(query);
        return result.ToActionResult();
    }

    [HttpGet("general")]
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
    public async Task<ActionResult<Guid>> CreateGeneral([FromBody] CreateGeneralProposalCommand command)
    {
        var result = await _mediator.Send(command);
        return result.ToCreatedActionResult(nameof(GetById), id => new { id });
    }

    [HttpPost("team")]
    public async Task<ActionResult<Guid>> CreateTeam([FromBody] CreateTeamProposalCommand command)
    {
        var result = await _mediator.Send(command);
        return result.ToCreatedActionResult(nameof(GetById), id => new { id });
    }

    [HttpPut("{id}")]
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
    public async Task<IActionResult> SubmitToDepartmentHead(Guid id)
    {
        var result = await _mediator.Send(new SubmitProposalToDepartmentHeadCommand { ProposalId = id });
        return result.ToNoContentActionResult();
    }

    [HttpPost("{id}/approve")]
    public async Task<IActionResult> Approve(Guid id, [FromBody] ApproveProposalCommand command)
    {
        if (id != command.ProposalId)
        {
            return BadRequest(new { message = "ID mismatch" });
        }

        var result = await _mediator.Send(command);
        return result.ToNoContentActionResult();
    }

    [HttpPost("{id}/reject")]
    public async Task<IActionResult> Reject(Guid id, [FromBody] RejectProposalCommand command)
    {
        if (id != command.ProposalId)
        {
            return BadRequest(new { message = "ID mismatch" });
        }

        var result = await _mediator.Send(command);
        return result.ToNoContentActionResult();
    }
}

