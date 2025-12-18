using MediatR;
using Microsoft.AspNetCore.Mvc;
using Sila.Application.Features.Academic.Departments.Commands.CreateDepartment;
using Sila.Application.Features.Academic.Departments.Commands.DeleteDepartment;
using Sila.Application.Features.Academic.Departments.Commands.UpdateDepartment;
using Sila.Application.Features.Academic.Departments.Dtos;
using Sila.Application.Features.Academic.Departments.Queries.GetAllDepartments;
using Sila.Application.Features.Academic.Departments.Queries.GetDepartmentById;

namespace Sila.Api.Controllers;

[ApiController]
[Route("api/[controller]")]
public class DepartmentsController : ControllerBase
{
    private readonly IMediator _mediator;

    public DepartmentsController(IMediator mediator)
    {
        _mediator = mediator;
    }

    [HttpGet]
    public async Task<ActionResult<List<DepartmentDto>>> GetAll()
    {
        var departments = await _mediator.Send(new GetAllDepartmentsQuery());
        return Ok(departments);
    }

    [HttpGet("{id}")]
    public async Task<ActionResult<DepartmentDto>> GetById(Guid id)
    {
        var department = await _mediator.Send(new GetDepartmentByIdQuery { Id = id });
        return Ok(department);
    }

    [HttpPost]
    public async Task<ActionResult<Guid>> Create([FromBody] CreateDepartmentCommand command)
    {
        var id = await _mediator.Send(command);
        return CreatedAtAction(nameof(GetById), new { id }, id);
    }

    [HttpPut("{id}")]
    public async Task<IActionResult> Update(Guid id, [FromBody] UpdateDepartmentCommand command)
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
        await _mediator.Send(new DeleteDepartmentCommand { Id = id });
        return NoContent();
    }
}

