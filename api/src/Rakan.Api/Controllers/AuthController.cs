using Microsoft.AspNetCore.Mvc;
using Microsoft.EntityFrameworkCore;
using Rakan.Application.Abstractions;
using Rakan.Application.Auth;

namespace Rakan.Api.Controllers;

[ApiController]
[Route("api/auth")]
public sealed class AuthController(
    IApplicationDbContext dbContext,
    IPasswordHasher passwordHasher,
    IJwtTokenService jwtTokenService) : ControllerBase
{
    [HttpPost("login")]
    public async Task<ActionResult<AuthResponse>> Login(LoginRequest request, CancellationToken cancellationToken)
    {
        var email = (request.Email ?? string.Empty).Trim().ToLowerInvariant();
        if (email.Length == 0 || string.IsNullOrEmpty(request.Password))
            return Unauthorized(new { message = "Invalid email or password." });

        var user = await dbContext.Users.SingleOrDefaultAsync(
            candidate => candidate.Email.Trim().ToLower() == email,
            cancellationToken);

        if (user is null || !passwordHasher.Verify(request.Password, user.PasswordHash))
        {
            return Unauthorized(new { message = "Invalid email or password." });
        }

        return Ok(new AuthResponse(jwtTokenService.CreateToken(user), user.Email, user.Role));
    }
}
