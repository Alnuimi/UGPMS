using System.Text;
using Microsoft.AspNetCore.Authentication.JwtBearer;
using Microsoft.EntityFrameworkCore;
using Microsoft.IdentityModel.Tokens;
using Sila.Api.Middleware;
using Sila.Application;
using Sila.Infrastructure;
using Sila.Infrastructure.Persistence;
using Sila.Infrastructure.Persistence.Seeding;
using Sila.Api.Authorization;
using Microsoft.AspNetCore.Authorization;
using Serilog;
using Sila.Api.Extensions;
using Sila.Api.Hubs;
using Sila.Api.Services;
using Sila.Application.Common.Interfaces;
using Microsoft.EntityFrameworkCore.Metadata;

// var builder = WebApplication.CreateBuilder(args){
//     ContentRootPath = Directory.GetCurrentDirectory(),
//     WebRootPath = Directory.GetCurrentDirectory()
//
// };
var builder = WebApplication.CreateBuilder(new WebApplicationOptions
{
    ContentRootPath = Directory.GetCurrentDirectory(),
    WebRootPath = Directory.GetCurrentDirectory()
});

builder.Host.UseSerilog((context, loggerConfig) =>
    loggerConfig.ReadFrom.Configuration(context.Configuration));
// Add services to the container
builder.Services.AddControllers(options =>
{
    // Add custom model binder for Guid
    options.ModelBinderProviders.Insert(0, new Sila.Api.ModelBinders.ModelBinderProvider());
});
builder.Services.AddEndpointsApiExplorer();
// builder.Services.AddSwaggerGen();
builder.Services.AddSwaggerGen(c =>
{
    c.CustomSchemaIds(type => type.FullName);
});

// Add Application layer
builder.Services.AddApplication();

// Add Infrastructure layer
builder.Services.AddInfrastructure(builder.Configuration);

// Add SignalR for real-time notifications
builder.Services.AddSignalR();

// Register SignalR NotificationService
builder.Services.AddScoped<INotificationService, NotificationService>();

// Add Authentication (required for [Authorize] attribute)
builder.Services.AddAuthentication(options =>
{
    options.DefaultAuthenticateScheme = "JWT";
    options.DefaultChallengeScheme = "JWT";
})
.AddJwtBearer("JWT", options =>
{
    var secretKey = builder.Configuration["Jwt:SecretKey"] ?? throw new InvalidOperationException("JWT SecretKey is not configured");
    var key = Encoding.UTF8.GetBytes(secretKey);
    
    options.TokenValidationParameters = new Microsoft.IdentityModel.Tokens.TokenValidationParameters
    {
        ValidateIssuerSigningKey = true,
        IssuerSigningKey = new Microsoft.IdentityModel.Tokens.SymmetricSecurityKey(key),
        ValidateIssuer = true,
        ValidIssuer = builder.Configuration["Jwt:Issuer"] ?? "Sila",
        ValidateAudience = true,
        ValidAudience = builder.Configuration["Jwt:Audience"] ?? "Sila",
        ValidateLifetime = true,
        ClockSkew = TimeSpan.Zero
        
    };

    // Configure JWT for SignalR
    options.Events = new JwtBearerEvents
    {
        OnMessageReceived = context =>
        {
            var accessToken = context.Request.Query["access_token"];
            var path = context.HttpContext.Request.Path;
            
            // If the request is for our hub, read the access token from the query string
            if (!string.IsNullOrEmpty(accessToken) && path.StartsWithSegments("/hubs/notifications"))
            {
                context.Token = accessToken;
            }
            return Task.CompletedTask;
        }
    };
});

builder.Services.AddSingleton<IAuthorizationPolicyProvider, PermissionPolicyProvider>();
builder.Services.AddScoped<IAuthorizationHandler, PermissionAuthorizationHandler>(); 
// Add CORS for frontend
builder.Services.AddCors(options =>
{
    options.AddPolicy("AllowFrontend", policy =>
    {
        policy.WithOrigins("http://silaapi.runasp.net", "https://silaapi.runasp.net")
        // policy.WithOrigins("http://localhost:3000", "http://localhost:3001")
            .AllowAnyHeader()
            .AllowAnyMethod()
            .AllowCredentials(); // ضروري لـ SignalR
    });
});

var app = builder.Build();


// CORS must be before UseHttpsRedirection
app.UseCors("AllowFrontend");
app.UseDefaultFiles(new DefaultFilesOptions
{
    DefaultFileNames = new List<string> { "index.html" }
});
app.UseStaticFiles();
// Handle preflight OPTIONS requests explicitly
app.Use(async (context, next) =>
{
    if (context.Request.Method == "OPTIONS")
    {
        context.Response.Headers["Access-Control-Allow-Origin"] = context.Request.Headers["Origin"].ToString();
        context.Response.Headers["Access-Control-Allow-Methods"] = "GET, POST, PUT, DELETE, OPTIONS";
        context.Response.Headers["Access-Control-Allow-Headers"] = "Content-Type, Authorization";
        context.Response.Headers["Access-Control-Allow-Credentials"] = "true";
        context.Response.StatusCode = 200;
        await context.Response.CompleteAsync();
        return;
    }
    await next();
});

// Only use HTTPS redirection in production
if (app.Environment.IsDevelopment())
{
    app.UseSwagger();
    app.UseSwaggerUI();
    app.ApplyMigrations();
   
}
else
{
    app.UseSwagger();
    app.UseSwaggerUI();
}

// Add Static Files for uploaded files
var uploadsPath = Path.Combine(app.Environment.ContentRootPath, "uploads");
if (!Directory.Exists(uploadsPath))
{
    Directory.CreateDirectory(uploadsPath);
}

app.UseStaticFiles(new Microsoft.AspNetCore.Builder.StaticFileOptions
{
    FileProvider = new Microsoft.Extensions.FileProviders.PhysicalFileProvider(uploadsPath),
    RequestPath = "/uploads",
    OnPrepareResponse = ctx =>
    {
        // Add security headers
        ctx.Context.Response.Headers.Append("Cache-Control", "public, max-age=31536000");
    }
});

app.UseHttpsRedirection();

app.UseRequestContextLogging();

app.UseSerilogRequestLogging();

app.UseRequestLoggingMiddleware();

app.UseCustomExceptionHandler();
// Add Authentication & Authorization
app.UseAuthentication();
app.UseAuthorization();

// ActiveUserMiddleware removed - Active users are now calculated from RefreshTokens
// app.UseActiveUserMiddleware();

// Add JWT Authentication Middleware (for backward compatibility with existing code)
app.UseMiddleware<JwtAuthenticationMiddleware>();

// app.UseRequestContextLogging();

// app.UseSerilogRequestLogging();
// // Add Exception Handling Middleware after CORS
// app.UseMiddleware<ExceptionHandlingMiddleware>();
// app.UseMiddleware<CorrelationIdMiddleware>();
app.UseDefaultFiles();   // ⭐ مهم
app.UseStaticFiles();    // ⭐ مهم
app.MapControllers();

// Map SignalR Hubs
app.MapHub<NotificationHub>("/hubs/notifications");

// Apply database migrations and seed data
// using (var scope = app.Services.CreateScope())
// {
//     var services = scope.ServiceProvider;
//     var logger = services.GetRequiredService<ILogger<Program>>();
    
//     try
//     {
//         var context = services.GetRequiredService<ApplicationDbContext>();
        
//         // Check if database exists
//         var canConnect = await context.Database.CanConnectAsync();
//         if (!canConnect)
//         {
//             logger.LogWarning("Cannot connect to database. Please ensure the database exists and the connection string is correct.");
//             logger.LogWarning("If the database was deleted, you may need to create it manually or contact your database administrator.");
//         }
//         else
//         {
//             // Check if database has tables (to determine if it's a new database)
//             var pendingMigrations = await context.Database.GetPendingMigrationsAsync();
//             if (pendingMigrations.Any())
//             {
//                 logger.LogInformation("Applying {Count} pending database migrations...", pendingMigrations.Count());
//                 await context.Database.MigrateAsync();
//                 logger.LogInformation("Database migrations applied successfully.");
//             }
//             else
//             {
//                 logger.LogInformation("Database is up to date. No pending migrations.");
//             }
//         }
        
//         // Seed database (only if we can connect)
//         if (canConnect)
//         {
//             logger.LogInformation("Seeding database...");
//             await DbSeeder.SeedAsync(context, logger);
//             logger.LogInformation("Database seeded successfully.");
//         }
//     }
//     catch (Exception ex)
//     {
//         logger.LogError(ex, "An error occurred while migrating or seeding the database.");
//         // Don't throw in production - allow app to start even if seeding fails
//         // throw; // Uncomment this line if you want to prevent app from starting with invalid database state
//     }
// }


using(var scope = app.Services.CreateScope())
{
    var services = scope.ServiceProvider;
    var logger = services.GetRequiredService<ILogger<Program>>();
    try
    {
        var context = services.GetRequiredService<ApplicationDbContext>();
        // Apply migrations and seed data
        var canConnect = await context.Database.CanConnectAsync();
        if (canConnect)
        {
            
    // foreach (var entity in context.Model.GetEntityTypes())
    // {
    //     var tableName = entity.GetTableName() ?? "(no table)";
    //     var schema = entity.GetSchema() ?? "dbo";
    //     var tableId = StoreObjectIdentifier.Table(tableName, schema);
    //     logger.LogWarning($"Entity: {entity.Name} => Table: {schema}.{tableName}");
    //     foreach (var prop in entity.GetProperties())
    //     {
    //         var clr = prop.ClrType.Name;
    //         var colName = prop.GetColumnName(tableId) ?? prop.GetColumnName();
    //         string colType = prop.GetColumnType(tableId) ?? prop.GetColumnType() ?? "(no colType)";
    //         logger.LogWarning($"  {prop.Name} -> CLR: {clr}, Column: {colName}, DbType: {colType}");
    //         if (clr == "DateTime" && colType.Contains("datetimeoffset"))
    //         {
    //             logger.LogWarning("    >>> MISMATCH FOUND!");
    //         }
    //     }
    // }
            logger.LogInformation("Seeding database...");
            // await DbSeeder.SeedAsync(context, logger);
            logger.LogInformation("Database seeded successfully.");
        }
    }
    catch (Exception ex)
    {
        logger.LogError(ex, "An error occurred while migrating or seeding the database.");
        // Don't throw in production - allow app to start even if seeding fails
        // throw; // Uncomment this line if you want to prevent app from starting with invalid database state
    }
}

app.MapFallbackToFile("index.html");
app.Run();
