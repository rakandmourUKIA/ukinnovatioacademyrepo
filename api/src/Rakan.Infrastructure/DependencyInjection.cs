using Microsoft.EntityFrameworkCore;
using Microsoft.Extensions.Configuration;
using Microsoft.Extensions.DependencyInjection;
using Rakan.Application.Abstractions;
using Rakan.Infrastructure.Auth;
using Rakan.Infrastructure.Persistence;

namespace Rakan.Infrastructure;

public static class DependencyInjection
{
    public static IServiceCollection AddInfrastructure(this IServiceCollection services, IConfiguration configuration)
    {
        services.Configure<JwtOptions>(configuration.GetSection(JwtOptions.SectionName));

        services.AddDbContext<ApplicationDbContext>(options =>
            options.UseNpgsql(ResolveConnectionString(configuration)));

        services.AddScoped<IApplicationDbContext>(provider =>
            provider.GetRequiredService<ApplicationDbContext>());
        services.AddScoped<DatabaseSeeder>();
        services.AddSingleton<IJwtTokenService, JwtTokenService>();
        services.AddSingleton<IPasswordHasher, BCryptPasswordHasher>();

        return services;
    }

    /// <summary>
    /// Resolves the Postgres connection string with two-tier fallback so the
    /// API works on any host without per-host config:
    ///   1. ConnectionStrings:DefaultConnection (local docker-compose, Railway
    ///      when we set it explicitly) — Npgsql key-value format.
    ///   2. DATABASE_URL env var (Railway sets this automatically when the api
    ///      service references the postgres service) — postgres:// URL format,
    ///      converted here to Npgsql key-value format.
    ///
    /// This used to be (1) only, which meant if Railway lost the explicit
    /// ConnectionStrings__DefaultConnection variable, the API silently fell
    /// back to the localhost connection string baked into appsettings.json
    /// and every DB call hung trying to connect to nothing. The fallback to
    /// DATABASE_URL eliminates that whole class of outage.
    /// </summary>
    public static string ResolveConnectionString(IConfiguration configuration)
    {
        var explicitConnection = configuration.GetConnectionString("DefaultConnection");
        if (!string.IsNullOrWhiteSpace(explicitConnection) && !explicitConnection.Contains("localhost", System.StringComparison.OrdinalIgnoreCase))
        {
            return explicitConnection;
        }

        var databaseUrl = configuration["DATABASE_URL"]
            ?? System.Environment.GetEnvironmentVariable("DATABASE_URL");
        if (!string.IsNullOrWhiteSpace(databaseUrl))
        {
            return ConvertDatabaseUrlToNpgsql(databaseUrl);
        }

        // Last resort: return whatever was in config (likely the localhost
        // dev string). The boot path will log a clear error if the actual
        // connection fails.
        return explicitConnection ?? string.Empty;
    }

    private static string ConvertDatabaseUrlToNpgsql(string databaseUrl)
    {
        var uri = new System.Uri(databaseUrl);
        var userInfo = uri.UserInfo.Split(':', 2);
        var username = System.Uri.UnescapeDataString(userInfo[0]);
        var password = userInfo.Length > 1 ? System.Uri.UnescapeDataString(userInfo[1]) : string.Empty;
        var database = uri.AbsolutePath.TrimStart('/');
        var port = uri.Port > 0 ? uri.Port : 5432;
        return $"Host={uri.Host};Port={port};Database={database};Username={username};Password={password};SSL Mode=Prefer;Trust Server Certificate=true";
    }
}
