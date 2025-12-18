using MediatR;
using Microsoft.AspNetCore.Mvc;
using Sila.Application.Features.Academic.Students.Commands.CreateStudent;
using Sila.Application.Features.Academic.Students.Commands.DeleteStudent;
using Sila.Application.Features.Academic.Students.Commands.UpdateStudent;
using Sila.Application.Features.Academic.Students.Dtos;
using Sila.Application.Features.Academic.Students.Queries.GetAllStudents;
using Sila.Application.Features.Academic.Students.Queries.GetStudentById;

namespace Sila.Api.Controllers;

[ApiController]
[Route("api/[controller]")]
public class StudentsController : ControllerBase
{
    private readonly IMediator _mediator;

    public StudentsController(IMediator mediator)
    {
        _mediator = mediator;
    }

    [HttpGet]
    public async Task<ActionResult<List<StudentDto>>> GetAll()
    {
        var students = await _mediator.Send(new GetAllStudentsQuery());
        return Ok(students);
    }

    [HttpGet("{id}")]
    public async Task<ActionResult<StudentDto>> GetById(Guid id)
    {
        var student = await _mediator.Send(new GetStudentByIdQuery { Id = id });
        return Ok(student);
    }

    [HttpPost]
    public async Task<ActionResult<Guid>> Create([FromBody] CreateStudentCommand command)
    {
        var id = await _mediator.Send(command);
        return CreatedAtAction(nameof(GetById), new { id }, id);
    }

    [HttpPut("{id}")]
    public async Task<IActionResult> Update(Guid id, [FromBody] UpdateStudentCommand command)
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
        await _mediator.Send(new DeleteStudentCommand { Id = id });
        return NoContent();
    }
}

