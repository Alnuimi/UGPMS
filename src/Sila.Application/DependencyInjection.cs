using System.Reflection;
using MediatR;
using Microsoft.Extensions.DependencyInjection;
using Sila.Application.Common.Mappings;

namespace Sila.Application;

public static class DependencyInjection
{
    public static IServiceCollection AddApplication(this IServiceCollection services)
    {
        // Add MediatR
        services.AddMediatR(cfg => cfg.RegisterServicesFromAssembly(Assembly.GetExecutingAssembly()));

        // Add AutoMapper
        services.AddAutoMapper(typeof(MappingProfile));

        return services;
    }
}

