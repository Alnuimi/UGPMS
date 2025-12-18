using MediatR;
using Microsoft.AspNetCore.Mvc;
using Sila.Application.Features.Academic.UniversityStaff.Commands.CreateUniversityStaff;
using Sila.Application.Features.Academic.UniversityStaff.Commands.DeleteUniversityStaff;
using Sila.Application.Features.Academic.UniversityStaff.Commands.UpdateUniversityStaff;
using Sila.Application.Features.Academic.UniversityStaff.Dtos;
using Sila.Application.Features.Academic.UniversityStaff.Queries.GetAllUniversityStaff;
using Sila.Application.Features.Academic.UniversityStaff.Queries.GetUniversityStaffById;

namespace Sila.Api.Controllers;

[ApiController]
[Route("api/[controller]")]
public class UniversityStaffController : ControllerBase
{
    private readonly IMediator _mediator;

    public UniversityStaffController(IMediator mediator)
    {
        _mediator = mediator;
    }

    [HttpGet]
    public async Task<ActionResult<List<UniversityStaffDto>>> GetAll()
    {
        var staff = await _mediator.Send(new GetAllUniversityStaffQuery());
        return Ok(staff);
    }

    [HttpGet("{id}")]
    public async Task<ActionResult<UniversityStaffDto>> GetById(Guid id)
    {
        var staff = await _mediator.Send(new GetUniversityStaffByIdQuery { Id = id });
        return Ok(staff);
    }

    [HttpPost]
    public async Task<ActionResult<Guid>> Create([FromBody] CreateUniversityStaffCommand command)
    {
        var id = await _mediator.Send(command);
        return CreatedAtAction(nameof(GetById), new { id }, id);
    }

    [HttpPut("{id}")]
    public async Task<IActionResult> Update(Guid id, [FromBody] UpdateUniversityStaffCommand command)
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
        await _mediator.Send(new DeleteUniversityStaffCommand { Id = id });
        return NoContent();
    }
}

