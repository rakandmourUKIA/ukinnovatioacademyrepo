using System.IdentityModel.Tokens.Jwt;
using System.Security.Claims;
using System.Text;
using Microsoft.Extensions.Options;
using Microsoft.IdentityModel.Tokens;
using Rakan.Application.Abstractions;
using Rakan.Domain.Entities;

namespace Rakan.Infrastructure.Auth;

public sealed class JwtTokenService(IOptions<JwtOptions> options) : IJwtTokenService
{
    private readonly JwtOptions _options = options.Value;

    public string CreateToken(User user) => Issue(
        sub: user.Id.ToString(),
        email: user.Email,
        role: user.Role,
        expires: DateTime.UtcNow.AddMinutes(_options.ExpiryMinutes));

    public string CreateCustomerToken(Customer customer) => Issue(
        sub: customer.Id.ToString(),
        email: customer.Email,
        role: "Customer",
        expires: DateTime.UtcNow.AddMinutes(_options.ExpiryMinutes));

    public string CreatePasswordResetToken(Customer customer) => Issue(
        sub: customer.Id.ToString(),
        email: customer.Email,
        role: "PasswordReset",
        expires: DateTime.UtcNow.AddMinutes(10));

    private string Issue(string sub, string email, string role, DateTime expires)
    {
        var claims = new[]
        {
            new Claim(JwtRegisteredClaimNames.Sub, sub),
            new Claim(JwtRegisteredClaimNames.Email, email),
            new Claim(ClaimTypes.Role, role),
        };

        var credentials = new SigningCredentials(
            new SymmetricSecurityKey(Encoding.UTF8.GetBytes(_options.Secret)),
            SecurityAlgorithms.HmacSha256);

        var token = new JwtSecurityToken(
            issuer: _options.Issuer,
            audience: _options.Audience,
            claims: claims,
            expires: expires,
            signingCredentials: credentials);

        return new JwtSecurityTokenHandler().WriteToken(token);
    }
}
