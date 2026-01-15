using Microsoft.EntityFrameworkCore;
using Sila.Infrastructure.Persistence;
using Sila.Api.Middleware;

namespace Sila.Api.Extensions;

internal static class ApplicationBuilderExtensions
{
    public static void ApplyMigrations(this IApplicationBuilder app)
    {
        using (var scope = app.ApplicationServices.CreateScope())
        {
            var services = scope.ServiceProvider;
            var logger = services.GetRequiredService<ILogger<Program>>();

            try
            {
                var context = services.GetRequiredService<ApplicationDbContext>();

                // Check if database exists
                var canConnect = context.Database.CanConnect();
                if (!canConnect)
                {
                    logger.LogWarning("Cannot connect to database. Please ensure the database exists and the connection string is correct.");
                    logger.LogWarning("If the database was deleted, you may need to create it manually or contact your database administrator.");
                }
                else
                {
                    // Check if database has tables (to determine if it's a new database)
                    var pendingMigrations = context.Database.GetPendingMigrations();
                    if (pendingMigrations.Any())
                    {
                        logger.LogInformation("Applying {Count} pending database migrations...", pendingMigrations.Count());
                        context.Database.Migrate();
                        logger.LogInformation("Database migrations applied successfully.");
                    }
                    else
                    {
                        logger.LogInformation("Database is up to date. No pending migrations.");
                    }
                }

                // Seed database (only if we can connect)
                if (canConnect)
                {
                    // logger.LogInformation("Seeding database...");
                    // // await DbSeeder.SeedAsync(context, logger);
                    // logger.LogInformation("Database seeded successfully.");
                }
            }
            catch (Exception ex)
            {
                logger.LogError(ex, "An error occurred while migrating or seeding the database.");
                // Don't throw in production - allow app to start even if seeding fails
                // throw; // Uncomment this line if you want to prevent app from starting with invalid database state
            }
        }

    }

        public static void UseCustomExceptionHandler(this IApplicationBuilder app)
    {
        app.UseMiddleware<ExceptionHandlingMiddleware>();
    }

    public static IApplicationBuilder UseRequestContextLogging(this IApplicationBuilder app)
    {
        app.UseMiddleware<CorrelationIdMiddleware>();

        return app;
    }

    public static IApplicationBuilder UseActiveUserMiddleware(this IApplicationBuilder app)
    {
        app.UseMiddleware<ActiveUserMiddleware>();

        return app;
    }

    public static IApplicationBuilder UseRequestLoggingMiddleware(this IApplicationBuilder app)
    {
        app.UseMiddleware<RequestLoggingMiddleware>();

        return app;
    }
}