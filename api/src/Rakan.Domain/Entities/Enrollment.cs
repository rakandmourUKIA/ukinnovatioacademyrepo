using Rakan.Domain.Common;

namespace Rakan.Domain.Entities;

/// <summary>
/// An enrolment request lodged by a Customer for a specific Course.
///
/// Lifecycle: customer creates with Status = "pending". Admin reviews via the
/// admin enrollments page and sets Status to "approved" (with a coupon code
/// the customer can then use) or "rejected" (with an optional admin note).
/// Customer / course identity is denormalised for fast list rendering.
/// </summary>
public sealed class Enrollment : Entity
{
    public Guid CustomerId { get; set; }
    public string CustomerName { get; set; } = string.Empty;
    public string CustomerEmail { get; set; } = string.Empty;
    public Guid CourseId { get; set; }
    public string CourseTitle { get; set; } = string.Empty;
    public string CourseSlug { get; set; } = string.Empty;

    /// <summary>"pending" | "approved" | "rejected".</summary>
    public string Status { get; set; } = "pending";

    /// <summary>Optional message from the customer when requesting enrolment.</summary>
    public string? Message { get; set; }

    /// <summary>Coupon code surfaced to the customer once approved.</summary>
    public string? CouponCode { get; set; }

    /// <summary>Optional note the admin enters on approve/reject — visible to the customer.</summary>
    public string? AdminNote { get; set; }

    public DateTime? DecidedAtUtc { get; set; }
}
