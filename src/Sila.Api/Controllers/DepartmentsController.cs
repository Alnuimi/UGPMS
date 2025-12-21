using MediatR;
using Microsoft.AspNetCore.Mvc;
using Sila.Api.Extensions;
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
        var result = await _mediator.Send(new GetAllDepartmentsQuery());
        return result.ToActionResult();
    }

    [HttpGet("{id}")]
    public async Task<ActionResult<DepartmentDto>> GetById(Guid id)
    {
        var result = await _mediator.Send(new GetDepartmentByIdQuery { Id = id });
        return result.ToActionResult();
    }

    [HttpPost]
    public async Task<ActionResult<Guid>> Create([FromBody] CreateDepartmentCommand command)
    {
        var result = await _mediator.Send(command);
        return result.ToCreatedActionResult(nameof(GetById), id => new { id });
    }

    [HttpPut("{id}")]
    public async Task<IActionResult> Update(Guid id, [FromBody] UpdateDepartmentCommand command)
    {
        if (id != command.Id)
        {
            return BadRequest(new { message = "ID mismatch" });
        }

        var result = await _mediator.Send(command);
        return result.ToNoContentActionResult();
    }

    [HttpDelete("{id}")]
    public async Task<IActionResult> Delete(Guid id)
    {
        var result = await _mediator.Send(new DeleteDepartmentCommand { Id = id });
        return result.ToNoContentActionResult();
    }
}

