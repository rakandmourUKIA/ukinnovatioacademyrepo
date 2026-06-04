namespace Rakan.Application.Customers;

public sealed record CustomerDto(
    Guid Id,
    string Name,
    string Email,
    DateOnly DateOfBirth,
    string Mobile,
    DateTime CreatedAtUtc);

public sealed record CustomerAuthResponse(string Token, CustomerDto Customer);

public sealed record RegisterCustomerRequest(
    string Name,
    string Email,
    DateOnly DateOfBirth,
    string Mobile,
    string Password,
    string ConfirmPassword);

public sealed record CustomerLoginRequest(string Email, string Password);

public sealed record VerifyIdentityRequest(string Name, string Email, DateOnly DateOfBirth);

public sealed record VerifyIdentityResponse(string ResetToken);

public sealed record ResetPasswordRequest(string ResetToken, string NewPassword, string ConfirmPassword);

public sealed record EnrollmentDto(
    Guid Id,
    Guid CustomerId,
    string CustomerName,
    string CustomerEmail,
    Guid CourseId,
    string CourseTitle,
    string CourseSlug,
    string Status,
    string? Message,
    string? CouponCode,
    string? AdminNote,
    DateTime? DecidedAtUtc,
    DateTime CreatedAtUtc);

public sealed record CreateEnrollmentRequest(string CourseSlug, string? Message);

public sealed record DecideEnrollmentRequest(string Status, string? CouponCode, string? AdminNote);
