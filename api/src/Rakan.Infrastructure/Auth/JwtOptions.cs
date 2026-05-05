namespace Rakan.Infrastructure.Auth;

public sealed class JwtOptions
{
    public const string SectionName = "Jwt";
    public string Issuer { get; init; } = "rakan-api";
    public string Audience { get; init; } = "rakan-web";
    public string Secret { get; init; } = string.Empty;
    public int ExpiryMinutes { get; init; } = 120;
}
