using MediatR;
using Microsoft.AspNetCore.Mvc;
using Sila.Api.Extensions;
using Sila.Application.Features.Projects.Deliverables.Commands.ApproveDeliverable;
using Sila.Application.Features.Projects.Deliverables.Commands.RejectDeliverable;
using Sila.Application.Features.Projects.Deliverables.Commands.RequestDeliverableRevision;
using Sila.Application.Features.Projects.Deliverables.Commands.SubmitDeliverable;
using Sila.Application.Features.Projects.Deliverables.Commands.UploadDeliverableFile;
using Sila.Application.Features.Projects.Deliverables.Commands.UpdateDeliverable;
using Sila.Application.Features.Projects.Deliverables.Dtos;
using Sila.Application.Features.Projects.Deliverables.Queries.GetDeliverableById;
using Sila.Application.Features.Projects.Deliverables.Queries.GetProjectDeliverables;
using Microsoft.AspNetCore.Authorization;

namespace Sila.Api.Controllers;

[ApiController]
[Route("api/[controller]")]
[Authorize]
public class DeliverablesController : ControllerBase
{
    private readonly IMediator _mediator;

    public DeliverablesController(IMediator mediator)
    {
        _mediator = mediator;
    }

    [HttpGet("project/{projectId}")]
    [Authorize(Policy = "Permission:Deliverables.Read")]
    public async Task<ActionResult<List<DeliverableDto>>> GetByProject(Guid projectId)
    {
        var result = await _mediator.Send(new GetProjectDeliverablesQuery { ProjectId = projectId });
        return result.ToActionResult();
    }

    [HttpGet("{id}")]
    [Authorize(Policy = "Permission:Deliverables.Read")]
    public async Task<ActionResult<DeliverableDto>> GetById(Guid id)
    {
        var result = await _mediator.Send(new GetDeliverableByIdQuery { Id = id });
        return result.ToActionResult();
    }

    [HttpPost]
    [Authorize(Policy = "Permission:Deliverables.Submit")]
    public async Task<ActionResult<Guid>> Submit([FromBody] SubmitDeliverableCommand command)
    {
        var result = await _mediator.Send(command);
        return result.ToCreatedActionResult(nameof(GetById), id => new { id });
    }

    [HttpPost("upload")]
    [Authorize(Policy = "Permission:Deliverables.Submit")]
    [RequestSizeLimit(524288000)] // 500 MB
    [RequestFormLimits(MultipartBodyLengthLimit = 524288000)]
    public async Task<ActionResult<Guid>> UploadFile([FromForm] IFormFile file, [FromForm] Guid projectId, [FromForm] string title, [FromForm] string description, [FromForm] string type)
    {
        if (file == null || file.Length == 0)
        {
            return BadRequest(new { message = "File is required" });
        }

        if (string.IsNullOrWhiteSpace(title) || string.IsNullOrWhiteSpace(description) || string.IsNullOrWhiteSpace(type))
        {
            return BadRequest(new { message = "Title, description, and type are required" });
        }

        var memoryStream = new MemoryStream();
        await file.CopyToAsync(memoryStream);
        memoryStream.Position = 0;

        var command = new UploadDeliverableFileCommand
        {
            ProjectId = projectId,
            FileStream = memoryStream,
            FileName = file.FileName,
            FileSize = file.Length,
            Title = title,
            Description = description,
            Type = type
        };

        var result = await _mediator.Send(command);
        
        if (result.IsFailure)
        {
            return result.ToActionResult();
        }
        
        return result.ToCreatedActionResult(nameof(GetById), id => new { id });
    }

    [HttpPut("{id}")]
    [Authorize(Policy = "Permission:Deliverables.Update")]
    public async Task<IActionResult> Update(Guid id, [FromBody] UpdateDeliverableCommand command)
    {
        if (id != command.Id)
        {
            return BadRequest(new { message = "ID mismatch" });
        }

        var result = await _mediator.Send(command);
        return result.ToNoContentActionResult();
    }

    /// <summary>
    /// Approve a deliverable with a score
    /// </summary>
    [HttpPost("{id}/approve")]
    [Authorize(Policy = "Permission:Deliverables.Evaluate")]
    public async Task<ActionResult<Guid>> Approve(Guid id, [FromBody] ApproveDeliverableCommand command)
    {
        if (id != command.DeliverableId)
        {
            return BadRequest(new { message = "ID mismatch" });
        }

        var result = await _mediator.Send(command);
        return result.ToActionResult();
    }

    /// <summary>
    /// Reject a deliverable
    /// </summary>
    [HttpPost("{id}/reject")]
    [Authorize(Policy = "Permission:Deliverables.Evaluate")]
    public async Task<ActionResult<Guid>> Reject(Guid id, [FromBody] RejectDeliverableCommand command)
    {
        if (id != command.DeliverableId)
        {
            return BadRequest(new { message = "ID mismatch" });
        }

        var result = await _mediator.Send(command);
        return result.ToActionResult();
    }

    /// <summary>
    /// Request revision for a deliverable
    /// </summary>
    [HttpPost("{id}/request-revision")]
    [Authorize(Policy = "Permission:Deliverables.Evaluate")]
    public async Task<ActionResult<Guid>> RequestRevision(Guid id, [FromBody] RequestDeliverableRevisionCommand command)
    {
        if (id != command.DeliverableId)
        {
            return BadRequest(new { message = "ID mismatch" });
        }

        var result = await _mediator.Send(command);
        return result.ToActionResult();
    }
}
