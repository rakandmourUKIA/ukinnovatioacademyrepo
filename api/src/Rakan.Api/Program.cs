using System.Text;
using Microsoft.AspNetCore.Authentication.JwtBearer;
using Microsoft.IdentityModel.Tokens;
using Microsoft.OpenApi.Models;
using Rakan.Api.Middleware;
using Rakan.Infrastructure;
using Rakan.Infrastructure.Auth;
using Rakan.Infrastructure.Persistence;
using Serilog;

var builder = WebApplication.CreateBuilder(args);

builder.Host.UseSerilog((context, configuration) =>
    configuration.ReadFrom.Configuration(context.Configuration).WriteTo.Console());

builder.Services.AddControllers();
builder.Services.AddEndpointsApiExplorer();
builder.Services.AddSwaggerGen(options =>
{
    options.SwaggerDoc("v1", new OpenApiInfo { Title = "Rakan Training API", Version = "v1" });
    options.AddSecurityDefinition("Bearer", new OpenApiSecurityScheme
    {
        Name = "Authorization",
        Type = SecuritySchemeType.Http,
        Scheme = "bearer",
        BearerFormat = "JWT",
        In = ParameterLocation.Header
    });
    options.AddSecurityRequirement(new OpenApiSecurityRequirement
    {
        {
            new OpenApiSecurityScheme
            {
                Reference = new OpenApiReference { Type = ReferenceType.SecurityScheme, Id = "Bearer" }
            },
            Array.Empty<string>()
        }
    });
});

builder.Services.AddCors(options =>
{
    options.AddPolicy("WebApp", policy =>
        policy.WithOrigins(builder.Configuration.GetSection("Cors:Origins").Get<string[]>() ?? ["http://localhost:4200"])
            .AllowAnyHeader()
            .AllowAnyMethod());
});

builder.Services.AddInfrastructure(builder.Configuration);

var jwtOptions = builder.Configuration.GetSection(JwtOptions.SectionName).Get<JwtOptions>()
    ?? throw new InvalidOperationException("JWT options are not configured.");

if (string.IsNullOrWhiteSpace(jwtOptions.Secret) || jwtOptions.Secret.Length < 32)
{
    throw new InvalidOperationException("Jwt:Secret must be at least 32 characters.");
}

builder.Services
    .AddAuthentication(JwtBearerDefaults.AuthenticationScheme)
    .AddJwtBearer(options =>
    {
        options.TokenValidationParameters = new TokenValidationParameters
        {
            ValidateIssuer = true,
            ValidateAudience = true,
            ValidateIssuerSigningKey = true,
            ValidateLifetime = true,
            ValidIssuer = jwtOptions.Issuer,
            ValidAudience = jwtOptions.Audience,
            IssuerSigningKey = new SymmetricSecurityKey(Encoding.UTF8.GetBytes(jwtOptions.Secret))
        };
    });

builder.Services.AddAuthorization();

var app = builder.Build();

// Log the resolved DB target (host/port/db/user only, password redacted) so a
// "can't connect to DB" production issue is one log line, not three hours of
// guessing whether the env var is set correctly.
{
    var resolvedConn = Rakan.Infrastructure.DependencyInjection.ResolveConnectionString(builder.Configuration);
    var safe = System.Text.RegularExpressions.Regex.Replace(resolvedConn, @"Password=[^;]*", "Password=***", System.Text.RegularExpressions.RegexOptions.IgnoreCase);
    app.Logger.LogInformation("DB connection target: {ConnectionString}", safe);
}

app.UseSerilogRequestLogging();

if (app.Environment.IsDevelopment())
{
    app.UseSwagger();
    app.UseSwaggerUI();
}

app.UseCors("WebApp");
app.UseMiddleware<CustomerAccountsPausedMiddleware>();
app.UseAuthentication();
app.UseAuthorization();
app.MapControllers();

// Seeding runs asynchronously AFTER the HTTP listener is up. Critical on
// Railway: the web container's nginx proxies /api/* to the api container
// at port 8080. If we run the seeder synchronously before app.Run(), the
// process is alive but not yet listening on 8080 — nginx tries to connect,
// fails, marks the upstream "temporarily disabled" (default cooldown 10s),
// and serves 502s. On a cold Railway Postgres connection the seeder can
// take 30-60s, well past nginx's tolerance, which is why we kept seeing
// the recurring "upstream server temporarily disabled while connecting"
// error in the proxy logs.
//
// Fire the seeder in a background Task so app.Run() is reached immediately
// and the listener binds 8080 within milliseconds. The seeder still runs
// (same scoped DI + try/catch as before) — it just no longer blocks the
// process from accepting connections. A seeder failure is logged but never
// kills the API.
_ = Task.Run(async () =>
{
    using var scope = app.Services.CreateScope();
    var logger = scope.ServiceProvider.GetRequiredService<Microsoft.Extensions.Logging.ILogger<Program>>();
    try
    {
        var seeder = scope.ServiceProvider.GetRequiredService<DatabaseSeeder>();
        await seeder.SeedAsync();
        logger.LogInformation("Database seeding completed.");
    }
    catch (Exception ex)
    {
        logger.LogError(ex, "Database seeding failed at startup. The API is up and will continue serving requests against the existing schema.");
    }
});

app.Run();

public partial class Program;
