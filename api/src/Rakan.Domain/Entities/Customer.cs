using Rakan.Domain.Common;

namespace Rakan.Domain.Entities;

/// <summary>
/// A public-site visitor who has signed up. Completely separate from <see cref="User"/>
/// (which is the admin login). Customers can request enrolment in courses; the admin
/// approves or rejects each request.
/// </summary>
public sealed class Customer : Entity
{
    public string Name { get; set; } = string.Empty;
    public string Email { get; set; } = string.Empty;
    public DateOnly DateOfBirth { get; set; }
    public string Mobile { get; set; } = string.Empty;
    public string PasswordHash { get; set; } = string.Empty;
}
