using MediatR;
using Microsoft.AspNetCore.Mvc;
using Sila.Api.Extensions;
using Sila.Application.Features.Projects.ProjectProposals.Commands.AssignProposalToTeam;
using Sila.Application.Features.Projects.ProjectProposals.Commands.CreateGeneralProposal;
using Sila.Application.Features.Projects.ProjectProposals.Commands.CreateTeamProposal;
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
    public async Task<ActionResult<List<ProjectProposalDto>>> GetAll()
    {
        var proposals = await _mediator.Send(new GetAllProposalsQuery());
        return Ok(proposals);
    }

    [HttpGet("general")]
    public async Task<ActionResult<List<ProjectProposalDto>>> GetGeneral()
    {
        var proposals = await _mediator.Send(new GetGeneralProposalsQuery());
        return Ok(proposals);
    }

    [HttpGet("{id}")]
    public async Task<ActionResult<ProjectProposalDto>> GetById(Guid id)
    {
        var proposal = await _mediator.Send(new GetProposalByIdQuery { Id = id });
        return Ok(proposal);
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

        await _mediator.Send(command);
        return NoContent();
    }

    [HttpPut("{id}/assign")]
    public async Task<IActionResult> AssignToTeam(Guid id, [FromBody] AssignProposalToTeamCommand command)
    {
        if (id != command.ProposalId)
        {
            return BadRequest(new { message = "ID mismatch" });
        }

        await _mediator.Send(command);
        return NoContent();
    }
}

