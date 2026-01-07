using MediatR;
using Microsoft.AspNetCore.Mvc;
using Sila.Api.Extensions;
using Sila.Application.Features.Academic.Students.Commands.CreateStudent;
using Sila.Application.Features.Academic.Students.Commands.DeleteStudent;
using Sila.Application.Features.Academic.Students.Commands.UpdateStudent;
using Sila.Application.Features.Academic.Students.Dtos;
using Sila.Application.Features.Academic.Students.Queries.GetAllStudents;
using Sila.Application.Features.Academic.Students.Queries.GetStudentById;
using Microsoft.AspNetCore.Authorization;
using Sila.Application.Features.Academic.Students.Queries.GetPagedStudents;
using Sila.Application.Features.Academic.Students.Queries.GetPagedStudentsByDepartment;

namespace Sila.Api.Controllers;

[ApiController]
[Route("api/[controller]")]
[Authorize]
public class StudentsController : ControllerBase
{
    private readonly IMediator _mediator;

    public StudentsController(IMediator mediator)
    {
        _mediator = mediator;
    }

    [HttpGet]
    [Authorize(Policy = "Permission:Students.Read")]
    public async Task<ActionResult<List<StudentDto>>> GetAll()
    {
        var result = await _mediator.Send(new GetAllStudentsQuery());
        return result.ToActionResult();
    }

    [HttpGet("paged")]
    [Authorize(Policy = "Permission:Students.Read")]
    public async Task<ActionResult<PagedStudentsDto>> GetAll(
        [FromQuery] int pageNumber = 1, 
        [FromQuery] int pageSize = 10,
        [FromQuery] string? searchTerm = null,
        [FromQuery] Guid? departmentId = null)
    {
        var query = new GetPagedStudentsQuery
        {
          PageNumber = pageNumber,
          PageSize = pageSize,
          SearchTerm = searchTerm,
          DepartmentId = departmentId
        };

        var result = await _mediator.Send(query);

        return result.ToActionResult();
    }
     [HttpGet("by-department/{departmentId}")]
    [Authorize(Policy = "Permission:Students.Read")]
    public async Task<ActionResult<PagedStudentsDto>> GetStudentsByDepartment(
        Guid departmentId,
        [FromQuery] int pageNumber = 1, 
        [FromQuery] int pageSize = 10,
        [FromQuery] string? searchTerm = null)
    {
        var query = new GetPagedStudentsByDepartmentQuery
        {
          PageNumber = pageNumber,
          PageSize = pageSize,
          SearchTerm = searchTerm,
          DepartmentId = departmentId
        };

        var result = await _mediator.Send(query);

        return result.ToActionResult();
    }

    [HttpGet("{id}")]
    [Authorize(Policy = "Permission:Students.Read")]
    public async Task<ActionResult<StudentDto>> GetById(Guid id)
    {
        var result = await _mediator.Send(new GetStudentByIdQuery { Id = id });
        return result.ToActionResult();
    }

    [HttpPost]
    [Authorize(Policy = "Permission:Students.Create")]
    public async Task<ActionResult<Guid>> Create([FromBody] CreateStudentCommand command)
    {
        var result = await _mediator.Send(command);
        return result.ToCreatedActionResult(nameof(GetById), id => new { id });
    }

    [HttpPut("{id}")]
    [Authorize(Policy = "Permission:Students.Update")]
    public async Task<IActionResult> Update(Guid id, [FromBody] UpdateStudentCommand command)
    {
        if (id != command.Id)
        {
            return BadRequest(new { message = "ID mismatch" });
        }

        var result = await _mediator.Send(command);
        return result.ToNoContentActionResult();
    }

    [HttpDelete("{id}")]
    [Authorize(Policy = "Permission:Students.Delete")]
    public async Task<IActionResult> Delete(Guid id)
    {
        var result = await _mediator.Send(new DeleteStudentCommand { Id = id });
        return result.ToNoContentActionResult();
    }
}

