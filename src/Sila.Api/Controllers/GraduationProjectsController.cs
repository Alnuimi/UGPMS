using MediatR;
using Microsoft.AspNetCore.Authorization;
using Microsoft.AspNetCore.Mvc;
using Sila.Api.Extensions;
using Sila.Application.Features.Projects.GraduationProjects.Commands.ApproveSupervision;
using Sila.Application.Features.Projects.GraduationProjects.Commands.ChangeProjectStatus;
using Sila.Application.Features.Projects.GraduationProjects.Commands.CreateGraduationProject;
using Sila.Application.Features.Projects.GraduationProjects.Commands.DeleteGraduationProject;
using Sila.Application.Features.Projects.GraduationProjects.Commands.ProposeSupervisor;
using Sila.Application.Features.Projects.GraduationProjects.Commands.RejectSupervision;
using Sila.Application.Features.Projects.GraduationProjects.Commands.ScheduleDiscussion;
using Sila.Application.Features.Projects.GraduationProjects.Commands.StartProject;
using Sila.Application.Features.Projects.GraduationProjects.Commands.UpdateGraduationProject;
using Sila.Application.Features.Projects.GraduationProjects.Dtos;
using Sila.Application.Features.Projects.GraduationProjects.Queries.GetAllGraduationProjects;
using Sila.Application.Features.Projects.GraduationProjects.Queries.GetGraduationProjectById;
using Sila.Application.Features.Projects.GraduationProjects.Queries.GetProjectsByTeam;
using Sila.Application.Features.Projects.GraduationProjects.Queries.GetProjectsPendingSupervisorApproval;
using Sila.Application.Features.Projects.GraduationProjects.Queries.GetSupervisedProjects;
using Sila.Application.Features.Projects.GraduationProjects.Queries.GetProjectsByDepartment;
using Sila.Application.Features.Projects.GraduationProjects.Queries.GetPagedGraduationProjects;
using Sila.Application.Features.Projects.GraduationProjects.Queries.GetPagedProjectsByDepartment;

namespace Sila.Api.Controllers;

[ApiController]
[Route("api/[controller]")]
[Authorize]
public class GraduationProjectsController : ControllerBase
{
    private readonly IMediator _mediator;

    public GraduationProjectsController(IMediator mediator)
    {
        _mediator = mediator;
    }

    [HttpGet]
    [Authorize(Policy = "Permission:Projects.Read")]
    public async Task<ActionResult<List<GraduationProjectDto>>> GetAll()
    {
        var result = await _mediator.Send(new GetAllGraduationProjectsQuery());
        return result.ToActionResult();
    }

    [HttpGet("getAll-new")]
    [Authorize(Policy = "Permission:Projects.Read")]
    public async Task<ActionResult<PagedGraduationProjectsDto>> GetAllPaged(
        [FromQuery] int pageNumber = 1, 
        [FromQuery] int pageSize = 10,
        [FromQuery] string? searchTerm = null,
        [FromQuery] Guid? departmentId = null)
    {
        var result = await _mediator.Send(new GetPagedGraduationProjectsQuery
        {
            PageNumber = pageNumber,
            PageSize = pageSize,
            SearchTerm = searchTerm,
            DepartmentId = departmentId
        });
        return result.ToActionResult();
    }

    [HttpGet("by-team/{teamId}")]
    [Authorize(Policy = "Permission:Projects.Team.Read")]
    public async Task<ActionResult<List<GraduationProjectDto>>> GetProjectsByTeam(Guid teamId)
    {
        // استخراج StudentId من JWT Token للتحقق من الأمان
        var studentIdClaim = User.FindFirst("StudentId")?.Value;
        if (string.IsNullOrWhiteSpace(studentIdClaim) || !Guid.TryParse(studentIdClaim, out var studentId))
        {
            return Unauthorized(new { message = "Student ID not found in token. Only students can view team projects." });
        }

        // التحقق من أن المستخدم هو عضو في الفريق يتم في Handler
        // تمرير StudentId للتحقق في Handler
        var result = await _mediator.Send(new GetProjectsByTeamQuery 
        { 
            TeamId = teamId,
            StudentId = studentId // Pass StudentId for security verification
        });
        return result.ToActionResult();
    }
    [HttpGet("by-department/{departmentId}")]
    [Authorize(Policy = "Permission:Projects.Read")]
    public async Task<ActionResult<List<GraduationProjectDto>>> GetProjectsByDepartment(Guid departmentId)
    {
        // استخراج StudentId من JWT Token للتحقق من الأمان
        var studentIdClaim = User.FindFirst("StaffId")?.Value;
        if (string.IsNullOrWhiteSpace(studentIdClaim) || !Guid.TryParse(studentIdClaim, out var studentId))
        {
            return Unauthorized(new { message = "Staff ID not found in token. Only department can view department projects." });
        }

        // التحقق من أن المستخدم هو عضو في الفريق يتم في Handler
        // تمرير StudentId للتحقق في Handler
        var result = await _mediator.Send(new GetProjectsByDepartmentQuery 
        { 
           DepartmentId = departmentId
        });
        return result.ToActionResult();
    }

    [HttpGet("by-department-new/{departmentId}")]
    [Authorize(Policy = "Permission:Projects.Read")]
    public async Task<ActionResult<PagedGraduationProjectsDto>> GetProjectsByDepartmentPaged(
        Guid departmentId, 
        [FromQuery] int pageNumber = 1, 
        [FromQuery] int pageSize = 10,
        [FromQuery] string? searchTerm = null)
    {
        var staffIdClaim = User.FindFirst("StaffId")?.Value;
        if (string.IsNullOrWhiteSpace(staffIdClaim) || !Guid.TryParse(staffIdClaim, out var staffId))
        {
            return Unauthorized(new { message = "Staff ID not found in token. Only department can view department projects." });
        }

        var result = await _mediator.Send(new GetPagedProjectsByDepartmentQuery 
        { 
           DepartmentId = departmentId,
           PageNumber = pageNumber,
           PageSize = pageSize,
           SearchTerm = searchTerm
        });
        return result.ToActionResult();
    }

    [HttpGet("pending-supervisor-approval/{supervisorStaffId}")]
    [Authorize(Policy = "Permission:Projects.Supervised.Read")]
    public async Task<ActionResult<List<GraduationProjectDto>>> GetProjectsPendingSupervisorApproval(Guid supervisorStaffId)
    {
        // استخراج StaffId من JWT Token للتحقق من الأمان
        var staffIdClaim = User.FindFirst("StaffId")?.Value;
        if (string.IsNullOrWhiteSpace(staffIdClaim) || !Guid.TryParse(staffIdClaim, out var staffId))
        {
            return BadRequest(new { message = "User is not a staff member or StaffId not found in token" });
        }

        // التحقق من أن supervisorStaffId يطابق StaffId من Token (الأمان)
        if (supervisorStaffId != staffId)
        {
            return Forbid("You can only view projects pending your own approval");
        }

        var result = await _mediator.Send(new GetProjectsPendingSupervisorApprovalQuery 
        { 
            SupervisorStaffId = supervisorStaffId 
        });
        return result.ToActionResult();
    }

    [HttpGet("supervised/{supervisorStaffId}")]
    [Authorize(Policy = "Permission:Projects.Supervised.Read")]
    public async Task<ActionResult<List<GraduationProjectDto>>> GetSupervisedProjects(Guid supervisorStaffId)
    {
        // استخراج StaffId من JWT Token للتحقق من الأمان
        var staffIdClaim = User.FindFirst("StaffId")?.Value;
        if (string.IsNullOrWhiteSpace(staffIdClaim) || !Guid.TryParse(staffIdClaim, out var staffId))
        {
            return BadRequest(new { message = "User is not a staff member or StaffId not found in token" });
        }

        // التحقق من أن supervisorStaffId يطابق StaffId من Token (الأمان)
        if (supervisorStaffId != staffId)
        {
            return Forbid("You can only view projects you supervise");
        }

        var result = await _mediator.Send(new GetSupervisedProjectsQuery
        {
            SupervisorStaffId = supervisorStaffId
        });
        return result.ToActionResult();
    }

    [HttpGet("{id}")]
    [Authorize(Policy = "Permission:Projects.Read")]
    public async Task<ActionResult<GraduationProjectDto>> GetById(Guid id)
    {
        var result = await _mediator.Send(new GetGraduationProjectByIdQuery { Id = id });
        return result.ToActionResult();
    }

    
    [HttpGet("{supervisorStaffId}/{id}")]
    [Authorize(Policy = "Permission:Projects.Supervised.Read")]
    public async Task<ActionResult<GraduationProjectDto>> GetById(Guid supervisorStaffId, Guid id)
    {
        var staffIdClaim = User.FindFirst("StaffId")?.Value;
        if (string.IsNullOrWhiteSpace(staffIdClaim) || !Guid.TryParse(staffIdClaim, out var staffId))
        {
            return BadRequest(new { message = "User is not a staff member or StaffId not found in token" });
        }

        // التحقق من أن supervisorStaffId يطابق StaffId من Token (الأمان)
        if (supervisorStaffId != staffId)
        {
            return Forbid("You can only view projects you supervise");
        }

        var result = await _mediator.Send(new GetGraduationProjectByIdQuery { Id = id });
        
        return result.ToActionResult();
    }

    [HttpPost]
    [Authorize(Policy = "Permission:Projects.Create")]
    public async Task<ActionResult<Guid>> Create([FromBody] CreateGraduationProjectCommand command)
    {
        var result = await _mediator.Send(command);
        return result.ToCreatedActionResult(nameof(GetById), id => new { id });
    }

    [HttpPut("{id}")]
    [Authorize(Policy = "Permission:Projects.Update")]
    public async Task<IActionResult> Update(Guid id, [FromBody] UpdateGraduationProjectCommand command)
    {
        if (id != command.Id)
        {
            return BadRequest(new { message = "ID mismatch" });
        }

        var result = await _mediator.Send(command);
        return result.ToNoContentActionResult();
    }

    [HttpPut("{id}/status")]
    [Authorize(Policy = "Permission:Projects.Update")]
    public async Task<IActionResult> ChangeStatus(Guid id, [FromBody] ChangeProjectStatusCommand command)
    {
        if (id != command.ProjectId)
        {
            return BadRequest(new { message = "ID mismatch" });
        }

        var result = await _mediator.Send(command);
        return result.ToNoContentActionResult();
    }

    [HttpDelete("{id}")]
    [Authorize(Policy = "Permission:Projects.Delete")]
    public async Task<IActionResult> Delete(Guid id)
    {
        var result = await _mediator.Send(new DeleteGraduationProjectCommand { Id = id });
        return result.ToNoContentActionResult();
    }

    [HttpPost("{id}/propose-supervisor")]
    [Authorize(Policy = "Permission:Projects.ProposeSupervisor")]
    public async Task<IActionResult> ProposeSupervisor(Guid id, [FromBody] ProposeSupervisorCommand command)
    {
        if (id != command.ProjectId)
        {
            return BadRequest(new { message = "ID mismatch" });
        }

        var result = await _mediator.Send(command);
        return result.ToNoContentActionResult();
    }

    [HttpPost("{id}/approve-supervision")]
    [Authorize(Policy = "Permission:Projects.ApproveSupervision")]
    public async Task<IActionResult> ApproveSupervision(Guid id, [FromBody] ApproveSupervisionCommand command)
    {
        if (id != command.ProjectId)
        {
            return BadRequest(new { message = "ID mismatch" });
        }

        var result = await _mediator.Send(command);
        return result.ToNoContentActionResult();
    }

    [HttpPost("{id}/reject-supervision")]
    [Authorize(Policy = "Permission:Projects.RejectSupervision")]
    public async Task<IActionResult> RejectSupervision(Guid id, [FromBody] RejectSupervisionCommand command)
    {
        if (id != command.ProjectId)
        {
            return BadRequest(new { message = "ID mismatch" });
        }

        var result = await _mediator.Send(command);
        return result.ToNoContentActionResult();
    }

    [HttpPost("{id}/start")]
    [Authorize(Policy = "Permission:Projects.Start")]
    public async Task<IActionResult> Start(Guid id, [FromBody] StartProjectCommand command)
    {
        if (id != command.ProjectId)
        {
            return BadRequest(new { message = "ID mismatch" });
        }

        var result = await _mediator.Send(command);
        return result.ToNoContentActionResult();
    }

    [HttpPost("{id}/schedule-discussion")]
    [Authorize(Policy = "Permission:Projects.ScheduleDiscussion")]
    public async Task<IActionResult> ScheduleDiscussion(Guid id, [FromBody] ScheduleDiscussionCommand command)
    {
        if (id != command.ProjectId)
        {
            return BadRequest(new { message = "ID mismatch" });
        }

        var result = await _mediator.Send(command);
        return result.ToNoContentActionResult();
    }
}

