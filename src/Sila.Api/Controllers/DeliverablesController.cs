using MediatR;
using Microsoft.AspNetCore.Mvc;
using Sila.Api.Extensions;
using Sila.Application.Features.Projects.Deliverables.Commands.EvaluateDeliverable;
using Sila.Application.Features.Projects.Deliverables.Commands.SubmitDeliverable;
using Sila.Application.Features.Projects.Deliverables.Commands.UpdateDeliverable;
using Sila.Application.Features.Projects.Deliverables.Dtos;
using Sila.Application.Features.Projects.Deliverables.Queries.GetDeliverableById;
using Sila.Application.Features.Projects.Deliverables.Queries.GetProjectDeliverables;

namespace Sila.Api.Controllers;

[ApiController]
[Route("api/[controller]")]
public class DeliverablesController : ControllerBase
{
    private readonly IMediator _mediator;

    public DeliverablesController(IMediator mediator)
    {
        _mediator = mediator;
    }

    [HttpGet("project/{projectId}")]
    public async Task<ActionResult<List<DeliverableDto>>> GetByProject(Guid projectId)
    {
        var result = await _mediator.Send(new GetProjectDeliverablesQuery { ProjectId = projectId });
        return result.ToActionResult();
    }

    [HttpGet("{id}")]
    public async Task<ActionResult<DeliverableDto>> GetById(Guid id)
    {
        var result = await _mediator.Send(new GetDeliverableByIdQuery { Id = id });
        return result.ToActionResult();
    }

    [HttpPost]
    public async Task<ActionResult<Guid>> Submit([FromBody] SubmitDeliverableCommand command)
    {
        var result = await _mediator.Send(command);
        return result.ToCreatedActionResult(nameof(GetById), id => new { id });
    }

    [HttpPut("{id}")]
    public async Task<IActionResult> Update(Guid id, [FromBody] UpdateDeliverableCommand command)
    {
        if (id != command.Id)
        {
            return BadRequest(new { message = "ID mismatch" });
        }

        var result = await _mediator.Send(command);
        return result.ToNoContentActionResult();
    }

    [HttpPut("{id}/evaluate")]
    public async Task<ActionResult<Guid>> Evaluate(Guid id, [FromBody] EvaluateDeliverableCommand command)
    {
        if (id != command.DeliverableId)
        {
            return BadRequest(new { message = "ID mismatch" });
        }

        var result = await _mediator.Send(command);
        return result.ToActionResult();
    }
}

