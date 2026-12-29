using System.Security.Claims;
using System.Text;
using System.Text.Json;
using Microsoft.AspNetCore.Http;
using Microsoft.Extensions.DependencyInjection;
using Rakan.Api.Middleware;
using Xunit;

namespace Rakan.Tests;

public sealed class CustomerAccountPauseTests
{
    [Theory]
    [InlineData("POST", "/api/customer-auth/register")]
    [InlineData("POST", "/api/customer-auth/login")]
    [InlineData("POST", "/api/customer-auth/verify-identity")]
    [InlineData("POST", "/api/customer-auth/reset-password")]
    [InlineData("GET", "/api/customer-auth/me")]
    [InlineData("POST", "/api/enrollments")]
    [InlineData("POST", "/api/enrollments/")]
    [InlineData("GET", "/api/enrollments/me")]
    [InlineData("POST", "/API/CUSTOMER-AUTH/REGISTER")]
    public async Task CustomerEndpoints_ArePausedBeforeReadingOrSavingData(string method, string path)
    {
        using var services = new ServiceCollection().AddOptions().BuildServiceProvider();
        var context = new DefaultHttpContext { RequestServices = services };
        context.Request.Method = method;
        context.Request.Path = path;
        context.Request.Body = new MemoryStream(Encoding.UTF8.GetBytes("{\"email\":\"test@example.invalid\"}"));
        context.Response.Body = new MemoryStream();
        // Previously issued customer sessions must not bypass the pause.
        context.User = new ClaimsPrincipal(new ClaimsIdentity([new Claim(ClaimTypes.Role, "Customer")], "Test"));
        var called = false;
        var middleware = new CustomerAccountsPausedMiddleware(_ => { called = true; return Task.CompletedTask; });

        await middleware.InvokeAsync(context);

        Assert.False(called);
        Assert.Equal(0L, context.Request.Body.Position);
        Assert.Equal(StatusCodes.Status503ServiceUnavailable, context.Response.StatusCode);
        Assert.Equal("no-store", context.Response.Headers.CacheControl.ToString());
        context.Response.Body.Position = 0;
        using var json = await JsonDocument.ParseAsync(context.Response.Body);
        Assert.Equal("customer_accounts_paused", json.RootElement.GetProperty("code").GetString());
    }

    [Theory]
    [InlineData("POST", "/api/auth/login")]
    [InlineData("GET", "/api/auth/me")]
    [InlineData("GET", "/admin/login")]
    [InlineData("GET", "/api/admin/enrollments")]
    [InlineData("PATCH", "/api/admin/enrollments/00000000-0000-0000-0000-000000000001")]
    [InlineData("GET", "/api/courses")]
    [InlineData("GET", "/api/health")]
    [InlineData("POST", "/api/contact")]
    [InlineData("GET", "/api/enrollments-other")]
    public async Task AdminAndUnrelatedEndpoints_ContinueThroughTheNormalPipeline(string method, string path)
    {
        var context = new DefaultHttpContext();
        context.Request.Method = method;
        context.Request.Path = path;
        var called = false;
        var middleware = new CustomerAccountsPausedMiddleware(http =>
        {
            called = true;
            http.Response.StatusCode = StatusCodes.Status204NoContent;
            return Task.CompletedTask;
        });

        await middleware.InvokeAsync(context);

        Assert.True(called);
        Assert.Equal(StatusCodes.Status204NoContent, context.Response.StatusCode);
    }
}
