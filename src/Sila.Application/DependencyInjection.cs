using System.Reflection;
using FluentValidation;
using MediatR;
using Microsoft.Extensions.DependencyInjection;
using Sila.Application.Common.Mappings;
using Sila.Application.Common.Behaviors;

namespace Sila.Application;

public static class DependencyInjection
{
    public static IServiceCollection AddApplication(this IServiceCollection services)
    {
        // Add FluentValidation
        services.AddMediatR(configuration =>
        {
             configuration.RegisterServicesFromAssembly(typeof(DependencyInjection).Assembly);

            configuration.AddOpenBehavior(typeof(LoggingBehavior<,>));

            configuration.AddOpenBehavior(typeof(ValidationBehavior<,>));

           // configuration.AddOpenBehavior(typeof(QueryCachingBehavior<,>));
        });
        
         
        // Add MediatR
        services.AddValidatorsFromAssembly(typeof(DependencyInjection).Assembly, includeInternalTypes: true);

        // Add AutoMapper
        services.AddAutoMapper(typeof(MappingProfile));

        return services;
    }
}

