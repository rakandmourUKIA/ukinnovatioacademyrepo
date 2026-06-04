using Rakan.Domain.Entities;

namespace Rakan.Application.Abstractions;

public interface IJwtTokenService
{
    /// <summary>Issue a session token for an admin user. Role = "Admin".</summary>
    string CreateToken(User user);

    /// <summary>Issue a session token for a public-site customer. Role = "Customer".</summary>
    string CreateCustomerToken(Customer customer);

    /// <summary>Issue a short-lived token used only to authorise a password reset.
    /// Role = "PasswordReset", subject = customer id, expires in ~10 minutes.</summary>
    string CreatePasswordResetToken(Customer customer);
}
