using Microsoft.Azure.Functions.Worker;
using Microsoft.Azure.Functions.Worker.Http;
using Microsoft.Extensions.Logging;
using System.Net;

namespace ProductApiDemo;

public class HttpProductLookupFunction
{
    private readonly ILogger<HttpProductLookupFunction> _logger;

    public HttpProductLookupFunction(ILoggerFactory loggerFactory)
    {
        _logger = loggerFactory.CreateLogger<HttpProductLookupFunction>();
    }

    [Function("GetProductPrice")]
    public async Task<HttpResponseData> Run(
        [HttpTrigger(AuthorizationLevel.Function, "get", Route = "products/{productId:int}")] HttpRequestData req,
        int productId)
    {
        _logger.LogInformation("Lookup request for product {ProductId}", productId);

        var response = req.CreateResponse(HttpStatusCode.OK);
        await response.WriteAsJsonAsync(new ProductPriceResponse(
            productId,
            productId switch
            {
                1001 => "Cloud Mug",
                1002 => "Serverless Hoodie",
                _ => "Workshop Item"
            },
            productId switch
            {
                1001 => 12.99m,
                1002 => 39.00m,
                _ => 9.99m
            },
            "USD",
            DateTime.UtcNow));

        return response;
    }

    private sealed record ProductPriceResponse(
        int ProductId,
        string Name,
        decimal Price,
        string Currency,
        DateTime GeneratedAtUtc);
}
