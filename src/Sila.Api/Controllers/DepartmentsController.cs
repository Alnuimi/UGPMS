using MediatR;
using Microsoft.AspNetCore.Mvc;
using Sila.Api.Extensions;
using Sila.Application.Features.Academic.Departments.Commands.CreateDepartment;
using Sila.Application.Features.Academic.Departments.Commands.DeleteDepartment;
using Sila.Application.Features.Academic.Departments.Commands.UpdateDepartment;
using Sila.Application.Features.Academic.Departments.Dtos;
using Sila.Application.Features.Academic.Departments.Queries.GetAllDepartments;
using Sila.Application.Features.Academic.Departments.Queries.GetDepartmentById;
using Microsoft.AspNetCore.Authorization;
using Sila.Application.Features.Academic.Departments.Queries.GetPagedDepartments;

namespace Sila.Api.Controllers;

[ApiController]
[Route("api/[controller]")]
[Authorize]
public class DepartmentsController : ControllerBase
{
    private readonly IMediator _mediator;

    public DepartmentsController(IMediator mediator)
    {
        _mediator = mediator;
    }

    [HttpGet]
    [Authorize(Policy = "Permission:Departments.Read")]
    public async Task<ActionResult<List<DepartmentDto>>> GetAll()
    {
        var result = await _mediator.Send(new GetAllDepartmentsQuery());
        return result.ToActionResult();
    }

    [HttpGet("paged")]
    [Authorize(Policy = "Permission:Departments.Read")]
    public async Task<ActionResult<PagedDepartmentsDto>> GetAll(
        [FromQuery] int pageNumber = 1, 
        [FromQuery] int pageSize = 10,
        [FromQuery] string? searchTerm = null)
    {
        var query = new GetPagedDepartmentsQuery
        {
          PageNumber = pageNumber,
          PageSize = pageSize,
          SearchTerm = searchTerm  
        };

        var result = await _mediator.Send(query);

        return result.ToActionResult();
    }

    [HttpGet("{id}")]
    [Authorize(Policy = "Permission:Departments.Read")]
    public async Task<ActionResult<DepartmentDto>> GetById(Guid id)
    {
        var result = await _mediator.Send(new GetDepartmentByIdQuery { Id = id });
        return result.ToActionResult();
    }

    [HttpPost]
    [Authorize(Policy = "Permission:Departments.Create")]
    public async Task<ActionResult<Guid>> Create([FromBody] CreateDepartmentCommand command)
    {
        var result = await _mediator.Send(command);
        return result.ToCreatedActionResult(nameof(GetById), id => new { id });
    }

    [HttpPut("{id}")]
    [Authorize(Policy = "Permission:Departments.Update")]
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
    [Authorize(Policy = "Permission:Departments.Delete")]
    public async Task<IActionResult> Delete(Guid id)
    {
        var result = await _mediator.Send(new DeleteDepartmentCommand { Id = id });
        return result.ToNoContentActionResult();
    }
}

