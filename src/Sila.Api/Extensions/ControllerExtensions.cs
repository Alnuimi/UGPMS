using Microsoft.AspNetCore.Mvc;
using Sila.Domain.SharedKernel;

namespace Sila.Api.Extensions;

public static class ControllerExtensions
{
    /// <summary>
    /// Converts a Result to an appropriate ActionResult
    /// </summary>
    public static ActionResult<T> ToActionResult<T>(this Result<T> result)
    {
        if (result.IsSuccess)
        {
            return new OkObjectResult(result.Value);
        }

        return result.Error!.Type switch
        {
            ErrorType.Validation => new BadRequestObjectResult(new { error = result.Error }),
            ErrorType.NotFound => new NotFoundObjectResult(new { error = result.Error }),
            ErrorType.Conflict => new ConflictObjectResult(new { error = result.Error }),
            ErrorType.Unauthorized => new UnauthorizedObjectResult(new { error = result.Error }),
            ErrorType.Forbidden => new ObjectResult(new { error = result.Error }) { StatusCode = 403 },
            ErrorType.BusinessRule => new BadRequestObjectResult(new { error = result.Error }),
            ErrorType.Internal => new ObjectResult(new { error = result.Error }) { StatusCode = 500 },
            _ => new BadRequestObjectResult(new { error = result.Error })
        };
    }

    /// <summary>
    /// Converts a Result to an appropriate ActionResult with Created response
    /// </summary>
    public static ActionResult<T> ToCreatedActionResult<T>(
        this Result<T> result,
        string actionName,
        Func<T, object?> routeValuesFactory)
    {
        if (result.IsSuccess)
        {
            var routeValues = routeValuesFactory(result.Value);
            return new CreatedAtActionResult(actionName, null, routeValues, result.Value);
        }

        return result.ToActionResult();
    }

    /// <summary>
    /// Converts a Result to an appropriate ActionResult with NoContent response
    /// </summary>
    public static ActionResult ToNoContentActionResult(this Result result)
    {
        if (result.IsSuccess)
        {
            return new NoContentResult();
        }

        return result.Error!.Type switch
        {
            ErrorType.Validation => new BadRequestObjectResult(new { error = result.Error }),
            ErrorType.NotFound => new NotFoundObjectResult(new { error = result.Error }),
            ErrorType.Conflict => new ConflictObjectResult(new { error = result.Error }),
            ErrorType.Unauthorized => new UnauthorizedObjectResult(new { error = result.Error }),
            ErrorType.Forbidden => new ObjectResult(new { error = result.Error }) { StatusCode = 403 },
            ErrorType.BusinessRule => new BadRequestObjectResult(new { error = result.Error }),
            ErrorType.Internal => new ObjectResult(new { error = result.Error }) { StatusCode = 500 },
            _ => new BadRequestObjectResult(new { error = result.Error })
        };
    }

    /// <summary>
    /// Converts a Result&lt;Unit&gt; to an appropriate ActionResult with NoContent response
    /// </summary>
    public static ActionResult ToNoContentActionResult(this Result<MediatR.Unit> result)
    {
        if (result.IsSuccess)
        {
            return new NoContentResult();
        }

        return result.Error!.Type switch
        {
            ErrorType.Validation => new BadRequestObjectResult(new { error = result.Error }),
            ErrorType.NotFound => new NotFoundObjectResult(new { error = result.Error }),
            ErrorType.Conflict => new ConflictObjectResult(new { error = result.Error }),
            ErrorType.Unauthorized => new UnauthorizedObjectResult(new { error = result.Error }),
            ErrorType.Forbidden => new ObjectResult(new { error = result.Error }) { StatusCode = 403 },
            ErrorType.BusinessRule => new BadRequestObjectResult(new { error = result.Error }),
            ErrorType.Internal => new ObjectResult(new { error = result.Error }) { StatusCode = 500 },
            _ => new BadRequestObjectResult(new { error = result.Error })
        };
    }
}

