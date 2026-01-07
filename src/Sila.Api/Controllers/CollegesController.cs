using MediatR;
using Microsoft.AspNetCore.Mvc;
using Sila.Api.Extensions;
using Sila.Application.Features.Academic.Colleges.Commands.CreateCollege;
using Sila.Application.Features.Academic.Colleges.Commands.DeleteCollege;
using Sila.Application.Features.Academic.Colleges.Commands.UpdateCollege;
using Sila.Application.Features.Academic.Colleges.Dtos;
using Sila.Application.Features.Academic.Colleges.Queries.GetAllColleges;
using Sila.Application.Features.Academic.Colleges.Queries.GetCollegeById;
using Microsoft.AspNetCore.Authorization;
using Sila.Application.Features.Academic.Colleges.Queries.GetPagedColleges;

namespace Sila.Api.Controllers;

[ApiController]
[Route("api/[controller]")]
[Authorize]
public class CollegesController : ControllerBase
{
    private readonly IMediator _mediator;

    public CollegesController(IMediator mediator)
    {
        _mediator = mediator;
    }

    [HttpGet]
    [Authorize(Policy = "Permission:Colleges.Read")]
    public async Task<ActionResult<List<CollegeDto>>> GetAll()
    {
        var result = await _mediator.Send(new GetAllCollegesQuery());
        return result.ToActionResult();
    }

    [HttpGet("paged")]
    [Authorize(Policy = "Permission:Colleges.Read")]
    public async Task<ActionResult<PagedCollegesDto>> GetAll(
        [FromQuery] int pageNumber = 1, 
        [FromQuery] int pageSize = 10,
        [FromQuery] string? searchTerm = null)
    {
        var query = new GetPagedCollegesQuery
        {
          PageNumber = pageNumber,
          PageSize = pageSize,
          SearchTerm = searchTerm  
        };

        var result = await _mediator.Send(query);

        return result.ToActionResult();
    }

    [HttpGet("{id}")]
    [Authorize(Policy = "Permission:Colleges.Read")]
    public async Task<ActionResult<CollegeDto>> GetById(Guid id)
    {
        var result = await _mediator.Send(new GetCollegeByIdQuery { Id = id });
        return result.ToActionResult();
    }

    [HttpPost]
    [Authorize(Policy = "Permission:Colleges.Create")]
    public async Task<ActionResult<Guid>> Create([FromBody] CreateCollegeCommand command)
    {
        var result = await _mediator.Send(command);
        return result.ToCreatedActionResult(nameof(GetById), id => new { id });
    }

    [HttpPut("{id}")]
    [Authorize(Policy = "Permission:Colleges.Update")]
    public async Task<IActionResult> Update(Guid id, [FromBody] UpdateCollegeCommand command)
    {
        if (id != command.Id)
        {
            return BadRequest(new { message = "ID mismatch" });
        }

        var result = await _mediator.Send(command);
        return result.ToNoContentActionResult();
    }

    [HttpDelete("{id}")]
    [Authorize(Policy = "Permission:Colleges.Delete")]
    public async Task<IActionResult> Delete(Guid id)
    {
        var result = await _mediator.Send(new DeleteCollegeCommand { Id = id });
        return result.ToNoContentActionResult();
    }
}

