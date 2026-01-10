using MediatR;
using Microsoft.AspNetCore.Authorization;
using Microsoft.AspNetCore.Mvc;
using Sila.Api.Extensions;
using Sila.Application.Features.Projects.Rooms.Queries.GetAvailableRooms;
using Sila.Application.Features.Projects.Rooms.Queries.GetAllRooms;
using Sila.Application.Features.Projects.Rooms.Queries.GetRoomById;
using Sila.Application.Features.Projects.Rooms.Commands.CreateRoom;
using Sila.Application.Features.Projects.Rooms.Commands.UpdateRoom;
using Sila.Application.Features.Projects.Rooms.Commands.DeleteRoom;
using Sila.Application.Features.Projects.Rooms.Dtos;

namespace Sila.Api.Controllers;

/// <summary>
/// Controller for managing discussion rooms
/// </summary>
[ApiController]
[Route("api/[controller]")]
[Authorize]
public class RoomsController : ControllerBase
{
    private readonly IMediator _mediator;

    public RoomsController(IMediator mediator)
    {
        _mediator = mediator;
    }

    /// <summary>
    /// Get all rooms
    /// </summary>
    /// <param name="activeOnly">Return only active rooms (default: false)</param>
    /// <returns>List of rooms</returns>
    [HttpGet]
    [Authorize(Policy = "Permission:Rooms.Read")]
    public async Task<ActionResult<List<RoomDto>>> GetAllRooms([FromQuery] bool activeOnly = false)
    {
        var query = new GetAllRoomsQuery { ActiveOnly = activeOnly };
        var result = await _mediator.Send(query);
        return result.ToActionResult();
    }

    /// <summary>
    /// Get room by ID
    /// </summary>
    /// <param name="id">Room ID</param>
    /// <returns>Room details</returns>
    [HttpGet("{id}")]
    [Authorize(Policy = "Permission:Rooms.Read")]
    public async Task<ActionResult<RoomDto>> GetRoomById(Guid id)
    {
        var query = new GetRoomByIdQuery { Id = id };
        var result = await _mediator.Send(query);
        return result.ToActionResult();
    }

    /// <summary>
    /// Get available rooms at a specific date and time
    /// </summary>
    /// <param name="dateTime">Date and time to check availability</param>
    /// <param name="minimumCapacity">Minimum required capacity (optional)</param>
    /// <param name="activeOnly">Return only active rooms (default: true)</param>
    /// <returns>List of available rooms</returns>
    [HttpGet("available")]
    [Authorize(Policy = "Permission:Rooms.Read")]
    public async Task<ActionResult<List<RoomDto>>> GetAvailableRooms(
        [FromQuery] DateTime? dateTime = null,
        [FromQuery] int? minimumCapacity = null,
        [FromQuery] bool activeOnly = true)
    {
        var query = new GetAvailableRoomsQuery
        {
            DateTime = dateTime,
            MinimumCapacity = minimumCapacity,
            ActiveOnly = activeOnly
        };

        var result = await _mediator.Send(query);
        return result.ToActionResult();
    }

    /// <summary>
    /// Create a new room
    /// </summary>
    /// <param name="command">Room creation details</param>
    /// <returns>Created room ID</returns>
    [HttpPost]
    [Authorize(Policy = "Permission:Rooms.Create")]
    public async Task<ActionResult<Guid>> CreateRoom([FromBody] CreateRoomCommand command)
    {
        var result = await _mediator.Send(command);
        if (result.IsFailure)
        {
            return BadRequest(new { message = result.Error });
        }
        return CreatedAtAction(nameof(GetRoomById), new { id = result.Value }, result.Value);
    }

    /// <summary>
    /// Update an existing room
    /// </summary>
    /// <param name="id">Room ID</param>
    /// <param name="command">Room update details</param>
    /// <returns>No content on success</returns>
    [HttpPut("{id}")]
    [Authorize(Policy = "Permission:Rooms.Update")]
    public async Task<IActionResult> UpdateRoom(Guid id, [FromBody] UpdateRoomCommand command)
    {
        if (id != command.Id)
        {
            return BadRequest(new { message = "ID mismatch" });
        }

        var result = await _mediator.Send(command);
        return result.ToNoContentActionResult();
    }

    /// <summary>
    /// Delete a room
    /// </summary>
    /// <param name="id">Room ID</param>
    /// <returns>No content on success</returns>
    [HttpDelete("{id}")]
    [Authorize(Policy = "Permission:Rooms.Delete")]
    public async Task<IActionResult> DeleteRoom(Guid id)
    {
        var command = new DeleteRoomCommand { Id = id };
        var result = await _mediator.Send(command);
        return result.ToNoContentActionResult();
    }
}

