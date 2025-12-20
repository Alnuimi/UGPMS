using MediatR;
using Microsoft.AspNetCore.Mvc;
using Sila.Api.Extensions;
using Sila.Application.Features.Projects.GraduationProjects.Commands.ChangeProjectStatus;
using Sila.Application.Features.Projects.GraduationProjects.Commands.CreateGraduationProject;
using Sila.Application.Features.Projects.GraduationProjects.Commands.DeleteGraduationProject;
using Sila.Application.Features.Projects.GraduationProjects.Commands.UpdateGraduationProject;
using Sila.Application.Features.Projects.GraduationProjects.Dtos;
using Sila.Application.Features.Projects.GraduationProjects.Queries.GetAllGraduationProjects;
using Sila.Application.Features.Projects.GraduationProjects.Queries.GetGraduationProjectById;

namespace Sila.Api.Controllers;

[ApiController]
[Route("api/[controller]")]
public class GraduationProjectsController : ControllerBase
{
    private readonly IMediator _mediator;

    public GraduationProjectsController(IMediator mediator)
    {
        _mediator = mediator;
    }

    [HttpGet]
    public async Task<ActionResult<List<GraduationProjectDto>>> GetAll()
    {
        var projects = await _mediator.Send(new GetAllGraduationProjectsQuery());
        return Ok(projects);
    }

    [HttpGet("{id}")]
    public async Task<ActionResult<GraduationProjectDto>> GetById(Guid id)
    {
        var project = await _mediator.Send(new GetGraduationProjectByIdQuery { Id = id });
        return Ok(project);
    }

    [HttpPost]
    public async Task<ActionResult<Guid>> Create([FromBody] CreateGraduationProjectCommand command)
    {
        var result = await _mediator.Send(command);
        return result.ToCreatedActionResult(nameof(GetById), id => new { id });
    }

    [HttpPut("{id}")]
    public async Task<IActionResult> Update(Guid id, [FromBody] UpdateGraduationProjectCommand command)
    {
        if (id != command.Id)
        {
            return BadRequest(new { message = "ID mismatch" });
        }

        await _mediator.Send(command);
        return NoContent();
    }

    [HttpPut("{id}/status")]
    public async Task<IActionResult> ChangeStatus(Guid id, [FromBody] ChangeProjectStatusCommand command)
    {
        if (id != command.ProjectId)
        {
            return BadRequest(new { message = "ID mismatch" });
        }

        await _mediator.Send(command);
        return NoContent();
    }

    [HttpDelete("{id}")]
    public async Task<IActionResult> Delete(Guid id)
    {
        await _mediator.Send(new DeleteGraduationProjectCommand { Id = id });
        return NoContent();
    }
}

