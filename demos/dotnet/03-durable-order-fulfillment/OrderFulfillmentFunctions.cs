using Microsoft.Azure.Functions.Worker;
using Microsoft.Azure.Functions.Worker.Extensions.DurableTask;
using Microsoft.Azure.Functions.Worker.Http;
using Microsoft.DurableTask;
using Microsoft.DurableTask.Client;
using System.Net;

namespace DurableOrderDemo;

public static class OrderFulfillmentFunctions
{
    [Function(nameof(OrderOrchestrator))]
    public static async Task<OrderResult> OrderOrchestrator([OrchestrationTrigger] TaskOrchestrationContext context)
    {
        var input = context.GetInput<OrderRequest>() ?? new OrderRequest("demo-order", 149.99m);

        string validation = await context.CallActivityAsync<string>(nameof(ValidateOrder), input.OrderId);

        Task<bool> inventoryTask = context.CallActivityAsync<bool>(nameof(ReserveInventory), input.OrderId);
        Task<bool> paymentTask = context.CallActivityAsync<bool>(nameof(ChargePayment), input);
        Task<string> shippingTask = context.CallActivityAsync<string>(nameof(CreateShippingLabel), input.OrderId);

        await Task.WhenAll(inventoryTask, paymentTask, shippingTask);

        bool completed = inventoryTask.Result && paymentTask.Result;
        return new OrderResult(
            input.OrderId,
            validation,
            shippingTask.Result,
            completed ? "Completed" : "Failed",
            context.CurrentUtcDateTime);
    }

    [Function("OrderOrchestrator_HttpStart")]
    public static async Task<HttpResponseData> Start(
        [HttpTrigger(AuthorizationLevel.Function, "post", Route = "orders/start/{orderId?}")] HttpRequestData req,
        [DurableClient] DurableTaskClient client,
        string? orderId)
    {
        var payload = new OrderRequest(orderId ?? $"ord-{Guid.NewGuid():N}"[..12], 149.99m);

        string instanceId = await client.ScheduleNewOrchestrationInstanceAsync(
            nameof(OrderOrchestrator),
            payload);

        return client.CreateCheckStatusResponse(req, instanceId);
    }

    [Function(nameof(ValidateOrder))]
    public static string ValidateOrder([ActivityTrigger] string orderId)
    {
        if (string.IsNullOrWhiteSpace(orderId))
        {
            throw new InvalidOperationException("Order id is required.");
        }

        return "Validated";
    }

    [Function(nameof(ReserveInventory))]
    public static bool ReserveInventory([ActivityTrigger] string orderId)
    {
        return !string.IsNullOrWhiteSpace(orderId);
    }

    [Function(nameof(ChargePayment))]
    public static bool ChargePayment([ActivityTrigger] OrderRequest order)
    {
        return order.TotalAmount > 0;
    }

    [Function(nameof(CreateShippingLabel))]
    public static string CreateShippingLabel([ActivityTrigger] string orderId)
    {
        return $"SHIP-{orderId.ToUpperInvariant()}";
    }

    public sealed record OrderRequest(string OrderId, decimal TotalAmount);

    public sealed record OrderResult(
        string OrderId,
        string Validation,
        string ShippingLabel,
        string Status,
        DateTime CompletedAtUtc);
}
