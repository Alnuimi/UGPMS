using MediatR;
using Sila.Application.Features.SystemHealth.Dtos;
using Sila.Domain.SharedKernel;

namespace Sila.Application.Features.SystemHealth.Querys;

public sealed record GetSystemHealthQuery 
    : IRequest<Result<SystemHealthDto>>;