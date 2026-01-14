using Microsoft.EntityFrameworkCore;
using Microsoft.Extensions.Configuration;
using Microsoft.Extensions.DependencyInjection;
using Sila.Domain.Academic.Repositories;
using Sila.Domain.Common;
using Sila.Domain.Common.Repositories;
using Sila.Domain.Identity.Repositories;
using Sila.Domain.Projects.Repositories;
// using Sila.Infrastructure.BackgroundServices;
using Sila.Infrastructure.FileStorage;
using Sila.Infrastructure.Identity.Services;
using Sila.Infrastructure.Persistence;
using Sila.Infrastructure.Persistence.Repositories;
using Sila.Infrastructure.Outbox;
using Quartz;
using Microsoft.Extensions.Options;
using Sila.Application.Common.Caching;
using Sila.Application.Common.Data;
using Sila.Infrastructure.Data;
using Sila.Application.Common.Clock;
using Sila.Application.Common.Email;
using Sila.Application.Common.Security;
using Sila.Infrastructure.Caching;
using Sila.Infrastructure.Clock;
using Sila.Infrastructure.Email;
using Sila.Infrastructure.Persistence.Services;
using Sila.Infrastructure.Security;
using Sila.Infrastructure.SystemHealth;

namespace Sila.Infrastructure;

public static class DependencyInjection
{
    public static IServiceCollection AddInfrastructure(
        this IServiceCollection services,
        IConfiguration configuration)
    {   
        services.AddTransient<IDateTimeProvider, DateTimeProvider>();
         string connectionString = configuration.GetConnectionString("DefaultConnection") ??
                                  throw new ArgumentNullException(nameof(configuration));
        // Add DbContext
        services.AddDbContext<ApplicationDbContext>(options =>
            options.UseSqlServer(
                connectionString,
                b => b.MigrationsAssembly(typeof(ApplicationDbContext).Assembly.FullName)
                      .CommandTimeout(60)));
        //   .EnableSensitiveDataLogging()
        //   .LogTo(Console.WriteLine, Microsoft.Extensions.Logging.LogLevel.Information));

        // Add UnitOfWork
        services.AddScoped<IUnitOfWork, UnitOfWork>();

        // Add Repositories
        services.AddScoped<ICollegeRepository, CollegeRepository>();
        services.AddScoped<IDepartmentRepository, DepartmentRepository>();
        services.AddScoped<IStudentRepository, StudentRepository>();
        services.AddScoped<IUniversityStaffRepository, UniversityStaffRepository>();
        services.AddScoped<IGraduationProjectRepository, GraduationProjectRepository>();
        services.AddScoped<IRoomRepository, RoomRepository>();
        services.AddScoped<ITeamRepository, TeamRepository>();
        services.AddScoped<ITeamIncreaseRequestRepository, TeamIncreaseRequestRepository>();
        services.AddScoped<IProjectProposalRepository, ProjectProposalRepository>();
        services.AddScoped<IDeliverableRepository, DeliverableRepository>();
        services.AddScoped<INotificationRepository, NotificationRepository>();

        // Identity Repositories
        services.AddScoped<IUserRepository, UserRepository>();
        services.AddScoped<IRoleRepository, RoleRepository>();
        services.AddScoped<IPermissionRepository, PermissionRepository>();
        services.AddScoped<IRefreshTokenRepository, RefreshTokenRepository>();
        services.AddScoped<IAuditLogRepository, AuditLogRepository>();

        // Identity Services
        services.AddScoped<Application.Common.Interfaces.IPasswordHasher, PasswordHasher>();
        services.AddScoped<Application.Common.Interfaces.IJwtService, JwtService>();
        services.AddScoped<Application.Common.Interfaces.IVerificationService, VerificationService>();
        services.AddScoped<Application.Common.Interfaces.IPermissionService, PermissionService>();
        services.AddScoped<Application.Common.Interfaces.IAuditService, AuditService>();
        services.AddScoped<Application.Common.Interfaces.IApplicationEventService, ApplicationEventService>();
        
        // System Health Services
        services
            .AddScoped<Application.Features.SystemHealth.Abstractions.ISystemHealthProvider, SystemHealthProvider>();
        services
            .AddSingleton<Application.Features.SystemHealth.Abstractions.IActiveUsersStore, ActiveUsersStore>();
        services
            .AddSingleton<Application.Features.SystemHealth.Abstractions.IResponseTimeStore, ResponseTimeStore>();
        // File Storage Service
        
        services.Configure<FileStorageOptions>(options =>
        {
            var section = configuration.GetSection(FileStorageOptions.SectionName);
            options.BasePath = section["BasePath"] ?? "uploads";
            if (long.TryParse(section["MaxFileSizeBytes"], out var maxSize))
                options.MaxFileSizeBytes = maxSize;
            options.AllowedExtensions = section["AllowedExtensions"] ?? "*";
        });
        services.AddScoped<Application.Common.Interfaces.IFileStorageService, LocalFileStorageService>();

        // Background Services
        // services.AddHostedService<OutboxProcessorService>();
        services.AddHttpContextAccessor();

        // SignalR Notification Service is registered in API layer (depends on Hub)


         services.AddSingleton<ISqlConnectionFactory>(_ =>
            new SqlConnectionFactory(connectionString));
         
        // AddCaching(services, configuration);
        AddMemoryCaching(services);
        
        AddBackgroundJobs(services, configuration);
        
        AddEmailService(services, configuration);
        return services;
    }

    private static void AddBackgroundJobs(IServiceCollection services, IConfiguration configuration)
    {
       services.Configure<OutboxOptions>(configuration.GetSection("Outbox"));
       services.Configure<Notifications.DiscussionReminderOptions>(configuration.GetSection(Notifications.DiscussionReminderOptions.SectionName));
       services.Configure<SystemHealth.Jobs.SystemHealthCollectorOptions>(configuration.GetSection(SystemHealth.Jobs.SystemHealthCollectorOptions.SectionName));
        services.AddQuartz();

        services.AddQuartzHostedService(options => options.WaitForJobsToComplete = true);

        services.ConfigureOptions<Outbox.ProcessOutboxMessagesJobSetup>();
        services.ConfigureOptions<Notifications.DiscussionReminderJobSetup>();
        
        services.ConfigureOptions<SystemHealth.Jobs.SystemHealthCollectorJobSetup>();
        // services.ConfigureOptions<SystemHealth.Jobs.SystemHealthCollectorJob>();
    }
    
    private static void AddCaching(IServiceCollection services, IConfiguration configuration)
    {
        string connectionString = configuration.GetConnectionString("Cache") ??
                                  throw new ArgumentNullException(nameof(configuration));
        
        // services.AddStackExchangeRedisCache(options => options.Configuration = connectionString);
        //
        // services.AddSingleton<ICacheService, CacheService>();
    }
    
    private static void AddMemoryCaching(IServiceCollection services)
    {
        services.AddMemoryCache();
        services.AddSingleton<ICacheService, MemoryCacheService>();
    }
    
    private static void AddEmailService(IServiceCollection services, IConfiguration configuration)
    {
        services.Configure<EmailConfiguration>(configuration.GetSection("EmailConfiguration"));
        services.AddSingleton<IVerificationCodeGenerator, VerificationCodeGenerator>();
        services.AddTransient<IEmailService, EmailService>();
        
    }
    
}
