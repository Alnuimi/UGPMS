using MediatR;
using Microsoft.AspNetCore.Mvc;
using Sila.Application.Features.Academic.Colleges.Commands.CreateCollege;
using Sila.Application.Features.Academic.Colleges.Commands.DeleteCollege;
using Sila.Application.Features.Academic.Colleges.Commands.UpdateCollege;
using Sila.Application.Features.Academic.Colleges.Dtos;
using Sila.Application.Features.Academic.Colleges.Queries.GetAllColleges;
using Sila.Application.Features.Academic.Colleges.Queries.GetCollegeById;

namespace Sila.Api.Controllers;

[ApiController]
[Route("api/[controller]")]
public class CollegesController : ControllerBase
{
    private readonly IMediator _mediator;

    public CollegesController(IMediator mediator)
    {
        _mediator = mediator;
    }

    [HttpGet]
    public async Task<ActionResult<List<CollegeDto>>> GetAll()
    {
        var colleges = await _mediator.Send(new GetAllCollegesQuery());
        return Ok(colleges);
    }

    [HttpGet("{id}")]
    public async Task<ActionResult<CollegeDto>> GetById(Guid id)
    {
        var college = await _mediator.Send(new GetCollegeByIdQuery { Id = id });
        return Ok(college);
    }

    [HttpPost]
    public async Task<ActionResult<Guid>> Create([FromBody] CreateCollegeCommand command)
    {
        var id = await _mediator.Send(command);
        return CreatedAtAction(nameof(GetById), new { id }, id);
    }

    [HttpPut("{id}")]
    public async Task<IActionResult> Update(Guid id, [FromBody] UpdateCollegeCommand command)
    {
        if (id != command.Id)
        {
            return BadRequest(new { message = "ID mismatch" });
        }

        await _mediator.Send(command);
        return NoContent();
    }

    [HttpDelete("{id}")]
    public async Task<IActionResult> Delete(Guid id)
    {
        await _mediator.Send(new DeleteCollegeCommand { Id = id });
        return NoContent();
    }
}

