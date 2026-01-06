using MediatR;
using Microsoft.AspNetCore.Mvc;
using Sila.Api.Extensions;
using Sila.Application.Features.Academic.UniversityStaff.Commands.CreateUniversityStaff;
using Sila.Application.Features.Academic.UniversityStaff.Commands.DeleteUniversityStaff;
using Sila.Application.Features.Academic.UniversityStaff.Commands.UpdateUniversityStaff;
using Sila.Application.Features.Academic.UniversityStaff.Dtos;
using Sila.Application.Features.Academic.UniversityStaff.Queries.GetAllUniversityStaff;
using Sila.Application.Features.Academic.UniversityStaff.Queries.GetUniversityStaffById;
using Sila.Application.Features.Academic.UniversityStaff.Queries.GetUniversityStaffByDepartmentId;
using Microsoft.AspNetCore.Authorization;
using Sila.Application.Features.Academic.UniversityStaff.Queries.GetPagedUniversityStaffs;

namespace Sila.Api.Controllers;

[ApiController]
[Route("api/[controller]")]
[Authorize]
public class UniversityStaffController : ControllerBase
{
    private readonly IMediator _mediator;

    public UniversityStaffController(IMediator mediator)
    {
        _mediator = mediator;
    }

    [HttpGet]
    [Authorize(Policy = "Permission:UniversityStaff.Read")]
    public async Task<ActionResult<List<UniversityStaffDto>>> GetAll()
    {
        var result = await _mediator.Send(new GetAllUniversityStaffQuery());
        return result.ToActionResult();
    }

    [HttpGet("paged")]
    [Authorize(Policy = "Permission:UniversityStaff.Read")]
    public async Task<ActionResult<PagedUniversityStaffsDto>> GetAll(
        [FromQuery] int pageNumber = 1, 
        [FromQuery] int pageSize = 10,
        [FromQuery] string? searchTerm = null)
    {
        var query = new GetPagedUniversityStaffsQuery
        {
          PageNumber = pageNumber,
          PageSize = pageSize,
          SearchTerm = searchTerm  
        };

        var result = await _mediator.Send(query);

        return result.ToActionResult();
    }

    [HttpGet("{id}")]
    [Authorize(Policy = "Permission:UniversityStaff.Read")]
    public async Task<ActionResult<UniversityStaffDto>> GetById(Guid id)
    {
        var result = await _mediator.Send(new GetUniversityStaffByIdQuery { Id = id });
        return result.ToActionResult();
    }

    [HttpGet("department/{departmentId}")]
    [Authorize] // ✅ بدون صلاحية UniversityStaff.Read - أي مستخدم مسجل يمكنه الوصول
    public async Task<ActionResult<List<UniversityStaffDto>>> GetByDepartmentId(Guid departmentId)
    {
        var result = await _mediator.Send(new GetUniversityStaffByDepartmentIdQuery(departmentId));
        return result.ToActionResult();
    }

    [HttpPost]
    [Authorize(Policy = "Permission:UniversityStaff.Create")]
    public async Task<ActionResult<Guid>> Create([FromBody] CreateUniversityStaffCommand command)
    {
        var result = await _mediator.Send(command);
        return result.ToCreatedActionResult(nameof(GetById), id => new { id });
    }

    [HttpPut("{id}")]
    [Authorize(Policy = "Permission:UniversityStaff.Update")]
    public async Task<IActionResult> Update(Guid id, [FromBody] UpdateUniversityStaffCommand command)
    {
        if (id != command.Id)
        {
            return BadRequest(new { message = "ID mismatch" });
        }

        var result = await _mediator.Send(command);
        return result.ToNoContentActionResult();
    }

    [HttpDelete("{id}")]
    [Authorize(Policy = "Permission:UniversityStaff.Delete")]
    public async Task<IActionResult> Delete(Guid id)
    {
        var result = await _mediator.Send(new DeleteUniversityStaffCommand { Id = id });
        return result.ToNoContentActionResult();
    }
}

