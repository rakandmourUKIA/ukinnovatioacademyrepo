namespace Rakan.Api.Middleware;

/// <summary>Pause customer accounts without affecting admin authentication or existing records.</summary>
public sealed class CustomerAccountsPausedMiddleware(RequestDelegate next)
{
    public async Task InvokeAsync(HttpContext context)
    {
        if (context.Request.Path.StartsWithSegments("/api/customer-auth", StringComparison.OrdinalIgnoreCase)
            || context.Request.Path.StartsWithSegments("/api/enrollments", StringComparison.OrdinalIgnoreCase))
        {
            context.Response.StatusCode = StatusCodes.Status503ServiceUnavailable;
            context.Response.Headers.CacheControl = "no-store";
            await context.Response.WriteAsJsonAsync(new
            {
                code = "customer_accounts_paused",
                message = "Customer accounts and online enrolment are temporarily unavailable."
            });
            return;
        }

        await next(context);
    }
}
