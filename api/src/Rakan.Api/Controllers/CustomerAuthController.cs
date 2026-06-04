using System.IdentityModel.Tokens.Jwt;
using System.Security.Claims;
using Microsoft.AspNetCore.Authorization;
using Microsoft.AspNetCore.Mvc;
using Microsoft.EntityFrameworkCore;
using Microsoft.Extensions.Options;
using Microsoft.IdentityModel.Tokens;
using Rakan.Application.Abstractions;
using Rakan.Application.Customers;
using Rakan.Domain.Entities;
using Rakan.Infrastructure.Auth;

namespace Rakan.Api.Controllers;

/// <summary>
/// Public-site customer accounts. Completely separate auth surface from
/// <see cref="AuthController"/> (admin). Tokens issued here carry role =
/// "Customer" so they cannot reach admin-only endpoints.
/// </summary>
[ApiController]
[Route("api/customer-auth")]
public sealed class CustomerAuthController(
    IApplicationDbContext dbContext,
    IPasswordHasher passwordHasher,
    IJwtTokenService jwtTokenService,
    IOptions<JwtOptions> jwtOptions) : ControllerBase
{
    private readonly JwtOptions _jwt = jwtOptions.Value;

    [HttpPost("register")]
    public async Task<ActionResult<CustomerAuthResponse>> Register(RegisterCustomerRequest request, CancellationToken ct)
    {
        var name = (request.Name ?? string.Empty).Trim();
        var email = (request.Email ?? string.Empty).Trim().ToLowerInvariant();
        var mobile = (request.Mobile ?? string.Empty).Trim();
        var password = request.Password ?? string.Empty;

        var error = Validate(name, email, mobile, password, request.ConfirmPassword);
        if (error is not null) return BadRequest(new { message = error });

        if (await dbContext.Customers.AnyAsync(c => c.Email == email, ct))
        {
            return BadRequest(new { message = "An account with that email already exists. Try signing in instead." });
        }

        var customer = new Customer
        {
            Name = name,
            Email = email,
            DateOfBirth = request.DateOfBirth,
            Mobile = mobile,
            PasswordHash = passwordHasher.Hash(password),
        };
        dbContext.Customers.Add(customer);
        await dbContext.SaveChangesAsync(ct);

        return Ok(new CustomerAuthResponse(jwtTokenService.CreateCustomerToken(customer), ToDto(customer)));
    }

    [HttpPost("login")]
    public async Task<ActionResult<CustomerAuthResponse>> Login(CustomerLoginRequest request, CancellationToken ct)
    {
        var email = (request.Email ?? string.Empty).Trim().ToLowerInvariant();
        var customer = await dbContext.Customers.SingleOrDefaultAsync(c => c.Email == email, ct);
        if (customer is null || !passwordHasher.Verify(request.Password ?? string.Empty, customer.PasswordHash))
            return Unauthorized(new { message = "Invalid email or password." });

        return Ok(new CustomerAuthResponse(jwtTokenService.CreateCustomerToken(customer), ToDto(customer)));
    }

    /// <summary>
    /// Step 1 of password recovery (we don't have email service): the customer
    /// proves they own the account by submitting name + email + date of birth.
    /// On match we return a short-lived reset token; the client then calls
    /// /reset-password with that token + a new password.
    /// </summary>
    [HttpPost("verify-identity")]
    public async Task<ActionResult<VerifyIdentityResponse>> VerifyIdentity(VerifyIdentityRequest request, CancellationToken ct)
    {
        var name = (request.Name ?? string.Empty).Trim();
        var email = (request.Email ?? string.Empty).Trim().ToLowerInvariant();

        var customer = await dbContext.Customers.SingleOrDefaultAsync(c => c.Email == email, ct);
        // Compare case-insensitively on name and exact on DOB.
        if (customer is null ||
            !string.Equals(customer.Name, name, StringComparison.OrdinalIgnoreCase) ||
            customer.DateOfBirth != request.DateOfBirth)
        {
            return BadRequest(new { message = "We couldn't find an account matching those details." });
        }

        return Ok(new VerifyIdentityResponse(jwtTokenService.CreatePasswordResetToken(customer)));
    }

    [HttpPost("reset-password")]
    public async Task<IActionResult> ResetPassword(ResetPasswordRequest request, CancellationToken ct)
    {
        if (string.IsNullOrWhiteSpace(request.ResetToken))
            return BadRequest(new { message = "Reset token missing." });
        if (string.IsNullOrWhiteSpace(request.NewPassword) || request.NewPassword.Length < 8)
            return BadRequest(new { message = "Password must be at least 8 characters." });
        if (request.NewPassword != request.ConfirmPassword)
            return BadRequest(new { message = "Passwords do not match." });

        Guid customerId;
        try
        {
            var principal = ValidateResetToken(request.ResetToken);
            var sub = principal.FindFirstValue(JwtRegisteredClaimNames.Sub)
                   ?? principal.FindFirstValue(ClaimTypes.NameIdentifier);
            if (!Guid.TryParse(sub, out customerId))
                return BadRequest(new { message = "Reset token invalid." });
            var role = principal.FindFirstValue(ClaimTypes.Role);
            if (role != "PasswordReset")
                return BadRequest(new { message = "Reset token has the wrong scope." });
        }
        catch
        {
            return BadRequest(new { message = "Reset token invalid or expired. Start again from the forgot-password screen." });
        }

        var customer = await dbContext.Customers.SingleOrDefaultAsync(c => c.Id == customerId, ct);
        if (customer is null) return BadRequest(new { message = "Account not found." });

        customer.PasswordHash = passwordHasher.Hash(request.NewPassword);
        await dbContext.SaveChangesAsync(ct);
        return NoContent();
    }

    [Authorize(Roles = "Customer")]
    [HttpGet("me")]
    public async Task<ActionResult<CustomerDto>> Me(CancellationToken ct)
    {
        var id = CurrentCustomerId();
        if (id is null) return Unauthorized();
        var customer = await dbContext.Customers.SingleOrDefaultAsync(c => c.Id == id, ct);
        return customer is null ? Unauthorized() : Ok(ToDto(customer));
    }

    private Guid? CurrentCustomerId()
    {
        var sub = User.FindFirstValue(JwtRegisteredClaimNames.Sub)
               ?? User.FindFirstValue(ClaimTypes.NameIdentifier);
        return Guid.TryParse(sub, out var id) ? id : null;
    }

    private ClaimsPrincipal ValidateResetToken(string token)
    {
        var handler = new JwtSecurityTokenHandler();
        var parameters = new TokenValidationParameters
        {
            ValidateIssuer = true,
            ValidIssuer = _jwt.Issuer,
            ValidateAudience = true,
            ValidAudience = _jwt.Audience,
            ValidateLifetime = true,
            ValidateIssuerSigningKey = true,
            IssuerSigningKey = new SymmetricSecurityKey(System.Text.Encoding.UTF8.GetBytes(_jwt.Secret)),
            ClockSkew = TimeSpan.FromSeconds(15),
        };
        return handler.ValidateToken(token, parameters, out _);
    }

    private static CustomerDto ToDto(Customer c) =>
        new(c.Id, c.Name, c.Email, c.DateOfBirth, c.Mobile, c.CreatedAtUtc);

    private static string? Validate(string name, string email, string mobile, string password, string confirmPassword)
    {
        if (string.IsNullOrWhiteSpace(name)) return "Name is required.";
        if (name.Length > 140) return "Name must be 140 characters or fewer.";
        if (string.IsNullOrWhiteSpace(email) || !email.Contains('@')) return "A valid email address is required.";
        if (email.Length > 220) return "Email must be 220 characters or fewer.";
        if (string.IsNullOrWhiteSpace(mobile)) return "Mobile number is required.";
        if (mobile.Length > 60) return "Mobile number must be 60 characters or fewer.";
        if (string.IsNullOrEmpty(password) || password.Length < 8) return "Password must be at least 8 characters.";
        if (password != confirmPassword) return "Passwords do not match.";
        return null;
    }
}
