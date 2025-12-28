// using MediatR;
// using Microsoft.EntityFrameworkCore;
// using Microsoft.Extensions.DependencyInjection;
// using Microsoft.Extensions.Hosting;
// using Microsoft.Extensions.Logging;
// using Sila.Domain.Common.Entities;
// using Sila.Domain.SharedKernel;
// using Sila.Infrastructure.Persistence;
// using System.Text.Json;

// namespace Sila.Infrastructure.BackgroundServices;

// /// <summary>
// /// Background service that processes domain events from the Outbox
// /// </summary>
// public class OutboxProcessorService : BackgroundService
// {
//     private readonly IServiceProvider _serviceProvider;
//     private readonly ILogger<OutboxProcessorService> _logger;
//     private readonly TimeSpan _period = TimeSpan.FromSeconds(5);

//     public OutboxProcessorService(
//         IServiceProvider serviceProvider,
//         ILogger<OutboxProcessorService> logger)
//     {
//         _serviceProvider = serviceProvider;
//         _logger = logger;
//     }

//     protected override async Task ExecuteAsync(CancellationToken stoppingToken)
//     {
//         _logger.LogInformation("OutboxProcessorService is starting");

//         while (!stoppingToken.IsCancellationRequested)
//         {
//             try
//             {
//                 await ProcessOutboxMessagesAsync(stoppingToken);
//             }
//             catch (Exception ex)
//             {
//                 _logger.LogError(ex, "Error processing outbox messages");
//             }

//             await Task.Delay(_period, stoppingToken);
//         }

//         _logger.LogInformation("OutboxProcessorService is stopping");
//     }

//     private async Task ProcessOutboxMessagesAsync(CancellationToken cancellationToken)
//     {
//         using var scope = _serviceProvider.CreateScope();
//         var context = scope.ServiceProvider.GetRequiredService<ApplicationDbContext>();
//         var mediator = scope.ServiceProvider.GetRequiredService<IMediator>();

//         // Get unprocessed messages, ordered by occurrence time
//         var pendingMessages = await context.OutboxMessages
//             .Where(m => m.ProcessedOn == null)
//             .OrderBy(m => m.OccurredOn)
//             .Take(50) // Process in batches to avoid memory issues
//             .ToListAsync(cancellationToken);

//         if (pendingMessages.Count == 0)
//             return;

//         _logger.LogInformation("Processing {Count} outbox messages", pendingMessages.Count);

//         foreach (var message in pendingMessages)
//         {
//             // Process each message in a separate scope to ensure clean DbContext
//             using var messageScope = _serviceProvider.CreateScope();
//             var messageContext = messageScope.ServiceProvider.GetRequiredService<ApplicationDbContext>();
//             var messageMediator = messageScope.ServiceProvider.GetRequiredService<IMediator>();
            
//             // Reload the message in the new context
//             var messageToProcess = await messageContext.OutboxMessages
//                 .FirstOrDefaultAsync(m => m.Id == message.Id, cancellationToken);
            
//             if (messageToProcess == null || messageToProcess.ProcessedOn != null)
//                 continue;

//             try
//             {
//                 var domainEvent = DeserializeDomainEvent(messageToProcess);
//                 await messageMediator.Publish(domainEvent, cancellationToken);
//                 messageToProcess.MarkAsProcessed();
//                 await messageContext.SaveChangesAsync(cancellationToken);
//                 _logger.LogDebug("Processed outbox message {MessageId} of type {Type}", messageToProcess.Id, messageToProcess.Type);
//             }
//             catch (Exception ex)
//             {
//                 _logger.LogError(ex, "Error processing outbox message {MessageId} of type {Type}", messageToProcess.Id, messageToProcess.Type);
//                 messageToProcess.MarkAsFailed(ex.Message);
//                 await messageContext.SaveChangesAsync(cancellationToken);
//             }
//         }
//         _logger.LogInformation("Completed processing {Count} outbox messages", pendingMessages.Count);
//     }

//     private IDomainEvent DeserializeDomainEvent(OutboxMessage message)
//     {
//         var eventType = Type.GetType(message.Type);
//         if (eventType == null)
//             throw new InvalidOperationException($"Cannot find type: {message.Type}");

//         var domainEvent = JsonSerializer.Deserialize(message.Content, eventType);
//         if (domainEvent is not IDomainEvent domainEventTyped)
//             throw new InvalidOperationException($"Deserialized object is not IDomainEvent. Type: {eventType.Name}");

//         return domainEventTyped;
//     }
// }

