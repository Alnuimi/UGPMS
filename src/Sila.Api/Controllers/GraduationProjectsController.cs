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
using Sila.Application.Features.Projects.GraduationProjects.Commands.ProposeDiscussion;
using Sila.Application.Features.Projects.GraduationProjects.Commands.ApproveDiscussion;
using Sila.Application.Features.Projects.GraduationProjects.Commands.ChangeDiscussion;
using Sila.Application.Features.Projects.GraduationProjects.Commands.CancelDiscussion;
using Sila.Application.Features.Projects.GraduationProjects.Commands.CompleteProject;
using Sila.Application.Features.Projects.GraduationProjects.Commands.ArchiveProject;
using Sila.Application.Features.Projects.GraduationProjects.Dtos;
using Sila.Application.Features.Projects.GraduationProjects.Queries.GetAllGraduationProjects;
using Sila.Application.Features.Projects.GraduationProjects.Queries.GetGraduationProjectById;
using Sila.Application.Features.Projects.GraduationProjects.Queries.GetProjectsByTeam;
using Sila.Application.Features.Projects.GraduationProjects.Queries.GetProjectsPendingSupervisorApproval;
using Sila.Application.Features.Projects.GraduationProjects.Queries.GetSupervisedProjects;
using Sila.Application.Features.Projects.GraduationProjects.Queries.GetProjectsByDepartment;
using Sila.Application.Features.Projects.GraduationProjects.Queries.GetPagedGraduationProjects;
using Sila.Application.Features.Projects.GraduationProjects.Queries.GetPagedProjectsByDepartment;
using Sila.Application.Features.Projects.GraduationProjects.Queries.GetPendingDiscussions;
using Sila.Application.Features.Projects.GraduationProjects.Queries.CheckCommitteeAvailability;
using Sila.Application.Features.Projects.GraduationProjects.Queries.GetArchivedProjectsByDepartment;
using Sila.Application.Features.Projects.GraduationProjects.Queries.GetArchivedProjectsBySupervisor;
using PendingDiscussionDto = Sila.Application.Features.Projects.GraduationProjects.Queries.GetPendingDiscussions.PendingDiscussionDto;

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

    [HttpPost("{id}/complete")]
    public async Task<IActionResult> CompleteProject(Guid id)
    {
        // Extract StudentId from JWT token
        var studentIdClaim = User.FindFirst("StudentId")?.Value;
        if (string.IsNullOrWhiteSpace(studentIdClaim) || !Guid.TryParse(studentIdClaim, out var studentId))
        {
            return Unauthorized(new { message = "Student ID not found in token. Only students can complete projects." });
        }

        var command = new CompleteProjectCommand
        {
            ProjectId = id,
            StudentId = studentId
        };
        
        var result = await _mediator.Send(command);
        return result.ToNoContentActionResult();
    }

    /// <summary>
    /// Archive a project (Department Head only)
    /// </summary>
    /// <param name="id">Project ID</param>
    /// <returns>No content on success</returns>
    [HttpPost("{id}/archive")]
    [Authorize(Policy = "Permission:Projects.Archive")]
    public async Task<IActionResult> ArchiveProject(Guid id)
    {
        var staffIdClaim = User.FindFirst("StaffId")?.Value;
        if (string.IsNullOrWhiteSpace(staffIdClaim) || !Guid.TryParse(staffIdClaim, out var staffId))
        {
            return Unauthorized(new { message = "Staff ID not found in token. Only staff can archive projects." });
        }

        var command = new ArchiveProjectCommand
        {
            ProjectId = id,
            DepartmentHeadStaffId = staffId
        };
        
        var result = await _mediator.Send(command);
        return result.ToNoContentActionResult();
    }

    /// <summary>
    /// Get archived projects by department
    /// </summary>
    /// <param name="departmentId">Department ID</param>
    /// <param name="pageNumber">Page number</param>
    /// <param name="pageSize">Page size</param>
    /// <param name="searchTerm">Optional search term</param>
    /// <returns>Paged list of archived projects</returns>
    [HttpGet("archived/by-department/{departmentId}")]
    [Authorize(Policy = "Permission:Projects.Read")]
    public async Task<ActionResult<PagedGraduationProjectsDto>> GetArchivedProjectsByDepartment(
        Guid departmentId,
        [FromQuery] int pageNumber = 1,
        [FromQuery] int pageSize = 10,
        [FromQuery] string? searchTerm = null)
    {
        // Check if user is Admin - Admins can view archived projects without StaffId
        var userTypeClaim = User.FindFirst("UserType")?.Value;
        var isAdmin = userTypeClaim == "Admin";

        // If not admin, require StaffId
        if (!isAdmin)
        {
            var staffIdClaim = User.FindFirst("StaffId")?.Value;
            if (string.IsNullOrWhiteSpace(staffIdClaim) || !Guid.TryParse(staffIdClaim, out var staffId))
            {
                return Unauthorized(new { message = "Staff ID not found in token. Only staff or admin can view archived projects." });
            }
        }

        var result = await _mediator.Send(new GetArchivedProjectsByDepartmentQuery
        {
            DepartmentId = departmentId,
            PageNumber = pageNumber,
            PageSize = pageSize,
            SearchTerm = searchTerm
        });
        return result.ToActionResult();
    }

    /// <summary>
    /// Get archived projects by supervisor
    /// </summary>
    /// <param name="supervisorStaffId">Supervisor Staff ID</param>
    /// <returns>List of archived projects</returns>
    [HttpGet("archived/by-supervisor/{supervisorStaffId}")]
    [Authorize(Policy = "Permission:Projects.Supervised.Read")]
    public async Task<ActionResult<List<GraduationProjectDto>>> GetArchivedProjectsBySupervisor(Guid supervisorStaffId)
    {
        var staffIdClaim = User.FindFirst("StaffId")?.Value;
        if (string.IsNullOrWhiteSpace(staffIdClaim) || !Guid.TryParse(staffIdClaim, out var staffId))
        {
            return Unauthorized(new { message = "Staff ID not found in token. Only staff can view archived projects." });
        }

        if (supervisorStaffId != staffId)
        {
            return Forbid("You can only view archived projects you supervise.");
        }

        var result = await _mediator.Send(new GetArchivedProjectsBySupervisorQuery
        {
            SupervisorStaffId = supervisorStaffId
        });
        return result.ToActionResult();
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
    [Obsolete("Use ProposeDiscussion instead. This endpoint is kept for backward compatibility.")]
    public async Task<IActionResult> ScheduleDiscussion(Guid id, [FromBody] ScheduleDiscussionCommand command)
    {
        if (id != command.ProjectId)
        {
            return BadRequest(new { message = "ID mismatch" });
        }

        var result = await _mediator.Send(command);
        return result.ToNoContentActionResult();
    }

    #region Discussion Management Endpoints

    /// <summary>
    /// Propose a discussion date for a graduation project
    /// </summary>
    /// <param name="id">Project ID</param>
    /// <param name="command">Discussion proposal details</param>
    /// <returns>No content on success</returns>
    [HttpPost("{id}/propose-discussion")]
    [Authorize(Policy = "Permission:Projects.ProposeDiscussion")]
    public async Task<IActionResult> ProposeDiscussion(Guid id, [FromBody] ProposeDiscussionCommand command)
    {
        if (id != command.ProjectId)
        {
            return BadRequest(new { message = "ID mismatch" });
        }

        // Extract ProposedBy from JWT token if not provided
        var staffIdClaim = User.FindFirst("StaffId")?.Value;
        if (!string.IsNullOrWhiteSpace(staffIdClaim) && Guid.TryParse(staffIdClaim, out var staffId))
        {
            command.ProposedBy ??= staffId;
        }

        var result = await _mediator.Send(command);
        return result.ToNoContentActionResult();
    }

    /// <summary>
    /// Approve a proposed discussion (Department Head only)
    /// </summary>
    /// <param name="id">Project ID</param>
    /// <param name="discussionId">Discussion ID</param>
    /// <param name="command">Approval details</param>
    /// <returns>No content on success</returns>
    [HttpPost("{id}/discussions/{discussionId}/approve")]
    [Authorize(Policy = "Permission:Projects.ApproveDiscussion")]
    public async Task<IActionResult> ApproveDiscussion(Guid id, Guid discussionId, [FromBody] ApproveDiscussionCommand command)
    {
        if (id != command.ProjectId || discussionId != command.DiscussionId)
        {
            return BadRequest(new { message = "ID mismatch" });
        }

        // Extract ApprovedBy from JWT token
        var staffIdClaim = User.FindFirst("StaffId")?.Value;
        if (string.IsNullOrWhiteSpace(staffIdClaim) || !Guid.TryParse(staffIdClaim, out var staffId))
        {
            return Unauthorized(new { message = "Staff ID not found in token. Only department heads can approve discussions." });
        }

        command.ApprovedBy = staffId;

        var result = await _mediator.Send(command);
        return result.ToNoContentActionResult();
    }

    /// <summary>
    /// Change a discussion's details (date, committee, room)
    /// </summary>
    /// <param name="id">Project ID</param>
    /// <param name="discussionId">Discussion ID</param>
    /// <param name="command">Change details</param>
    /// <returns>No content on success</returns>
    [HttpPut("{id}/discussions/{discussionId}")]
    [Authorize(Policy = "Permission:Projects.ChangeDiscussion")]
    public async Task<IActionResult> ChangeDiscussion(Guid id, Guid discussionId, [FromBody] ChangeDiscussionCommand command)
    {
        if (id != command.ProjectId || discussionId != command.DiscussionId)
        {
            return BadRequest(new { message = "ID mismatch" });
        }

        // Extract ChangedBy from JWT token
        var staffIdClaim = User.FindFirst("StaffId")?.Value;
         var studentIdClaim = User.FindFirst("StudentId")?.Value;
       if ((string.IsNullOrWhiteSpace(staffIdClaim) || !Guid.TryParse(staffIdClaim, out var staffId) )&& 
        (string.IsNullOrWhiteSpace(studentIdClaim) || !Guid.TryParse(studentIdClaim, out  staffId)))
        {
            return Unauthorized(new { message = "Staff ID not found in token." });
        }

        command.ChangedBy = staffId;

        var result = await _mediator.Send(command);
        return result.ToNoContentActionResult();
    }

    /// <summary>
    /// Cancel a discussion
    /// </summary>
    /// <param name="id">Project ID</param>
    /// <param name="discussionId">Discussion ID</param>
    /// <param name="command">Cancellation details</param>
    /// <returns>No content on success</returns>
    [HttpDelete("{id}/discussions/{discussionId}")]
    [Authorize(Policy = "Permission:Projects.CancelDiscussion")]
    public async Task<IActionResult> CancelDiscussion(Guid id, Guid discussionId, [FromBody] CancelDiscussionCommand command)
    {
        if (id != command.ProjectId || discussionId != command.DiscussionId)
        {
            return BadRequest(new { message = "ID mismatch" });
        }

        // Extract CancelledBy from JWT token
        var staffIdClaim = User.FindFirst("StaffId")?.Value;
        if (string.IsNullOrWhiteSpace(staffIdClaim) || !Guid.TryParse(staffIdClaim, out var staffId))
        {
            return Unauthorized(new { message = "Staff ID not found in token." });
        }

        command.CancelledBy = staffId;

        var result = await _mediator.Send(command);
        return result.ToNoContentActionResult();
    }

    /// <summary>
    /// Get all discussions pending department review
    /// </summary>
    /// <param name="departmentId">Optional department ID filter</param>
    /// <returns>List of pending discussions</returns>
    [HttpGet("discussions/pending")]
    [Authorize(Policy = "Permission:Projects.ReadPendingDiscussions")]
    public async Task<ActionResult<List<PendingDiscussionDto>>> GetPendingDiscussions([FromQuery] Guid? departmentId = null)
    {
        var result = await _mediator.Send(new GetPendingDiscussionsQuery 
        { 
            DepartmentId = departmentId 
        });
        return result.ToActionResult();
    }

    /// <summary>
    /// Check committee availability for a discussion date
    /// </summary>
    /// <param name="query">Availability check parameters</param>
    /// <returns>True if available, false otherwise</returns>
    [HttpPost("discussions/check-availability")]
    [Authorize(Policy = "Permission:Projects.CheckAvailability")]
    public async Task<ActionResult<bool>> CheckCommitteeAvailability([FromBody] CheckCommitteeAvailabilityQuery query)
    {
        var result = await _mediator.Send(query);
        if (result.IsFailure)
        {
            return BadRequest(new { message = result.Error });
        }
        return Ok(result.Value.IsAvailable);
    }

    #endregion
}

