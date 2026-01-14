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
using Sila.Application.Features.Academic.Departments.Queries.GetDepartmentTeamSettings;
using Sila.Application.Features.Academic.Departments.Commands.UpdateDepartmentTeamSettings;
using System.Security.Claims;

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

    [HttpGet("{departmentId}/team-settings")]
    [Authorize(Policy = "Permission:Departments.ManageTeamCapacity")]
    public async Task<ActionResult<DepartmentTeamSettingsDto>> GetTeamSettings(Guid departmentId)
    {
        var result = await _mediator.Send(new GetDepartmentTeamSettingsQuery { DepartmentId = departmentId });
        return result.ToActionResult();
    }

    [HttpPut("{departmentId}/team-settings")]
    [Authorize(Policy = "Permission:Departments.ManageTeamCapacity")]
    public async Task<IActionResult> UpdateTeamSettings(Guid departmentId, [FromBody] UpdateDepartmentTeamSettingsCommand command)
    {
        if (departmentId != command.DepartmentId)
        {
            return BadRequest(new { message = "Department ID mismatch" });
        }

        // Extract StaffId from JWT token
        var staffIdClaim = User.FindFirst("StaffId")?.Value;
        if (string.IsNullOrWhiteSpace(staffIdClaim) || !Guid.TryParse(staffIdClaim, out var staffId))
        {
            return Unauthorized(new { message = "Staff ID not found in token. Only department heads can update team settings." });
        }

        command.StaffId = staffId;

        var result = await _mediator.Send(command);
        return result.ToNoContentActionResult();
    }
}

