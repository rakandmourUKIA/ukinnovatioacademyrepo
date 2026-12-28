using System.IdentityModel.Tokens.Jwt;
using System.Security.Claims;
using Microsoft.AspNetCore.Authorization;
using Microsoft.AspNetCore.Mvc;
using Microsoft.EntityFrameworkCore;
using Rakan.Application.Abstractions;
using Rakan.Application.Customers;
using Rakan.Domain.Entities;

namespace Rakan.Api.Controllers;

[ApiController]
[Route("api")]
public sealed class EnrollmentsController(IApplicationDbContext dbContext) : ControllerBase
{
    // ───────────────────────── Customer-facing ─────────────────────────

    /// <summary>Customer requests enrolment in a course by slug.</summary>
    [Authorize(Roles = "Customer")]
    [HttpPost("enrollments")]
    public async Task<ActionResult<EnrollmentDto>> RequestEnrollment(CreateEnrollmentRequest request, CancellationToken ct)
    {
        var customerId = CurrentCustomerId();
        if (customerId is null) return Unauthorized();

        if ((request.Message?.Length ?? 0) > 2000)
            return BadRequest(new { message = "Message must be 2,000 characters or fewer." });

        var customer = await dbContext.Customers.SingleOrDefaultAsync(c => c.Id == customerId, ct);
        if (customer is null) return Unauthorized();

        var slug = (request.CourseSlug ?? string.Empty).Trim();
        if (string.IsNullOrEmpty(slug)) return BadRequest(new { message = "Course slug is required." });

        var course = await dbContext.Courses.SingleOrDefaultAsync(c => c.Slug == slug, ct);
        if (course is null) return NotFound(new { message = "Course not found." });

        // If a previous request exists, surface it instead of trying to insert a duplicate
        // (the DB unique index would throw). The admin's decision sticks until the customer
        // explicitly re-enrols via a new request — which we treat as a reset to pending.
        var existing = await dbContext.Enrollments.SingleOrDefaultAsync(e => e.CustomerId == customer.Id && e.CourseId == course.Id, ct);
        if (existing is not null)
        {
            if (existing.Status == "pending")
            {
                return Ok(ToDto(existing));
            }
            // Re-application after a decision — reset to pending so admin re-reviews.
            existing.Status = "pending";
            existing.Message = (request.Message ?? string.Empty).Trim();
            existing.CouponCode = null;
            existing.AdminNote = null;
            existing.DecidedAtUtc = null;
            await dbContext.SaveChangesAsync(ct);
            return Ok(ToDto(existing));
        }

        var enrollment = new Enrollment
        {
            CustomerId = customer.Id,
            CustomerName = customer.Name,
            CustomerEmail = customer.Email,
            CourseId = course.Id,
            CourseTitle = course.Title,
            CourseSlug = course.Slug,
            Status = "pending",
            Message = string.IsNullOrWhiteSpace(request.Message) ? null : request.Message.Trim(),
        };
        dbContext.Enrollments.Add(enrollment);
        await dbContext.SaveChangesAsync(ct);
        return Ok(ToDto(enrollment));
    }

    /// <summary>List enrolments belonging to the signed-in customer.</summary>
    [Authorize(Roles = "Customer")]
    [HttpGet("enrollments/me")]
    public async Task<ActionResult<IReadOnlyList<EnrollmentDto>>> Mine(CancellationToken ct)
    {
        var customerId = CurrentCustomerId();
        if (customerId is null) return Unauthorized();

        var list = await dbContext.Enrollments
            .Where(e => e.CustomerId == customerId)
            .OrderByDescending(e => e.CreatedAtUtc)
            .Select(e => ToDto(e))
            .ToListAsync(ct);
        return Ok(list);
    }

    // ───────────────────────── Admin-facing ─────────────────────────

    [Authorize(Roles = "Admin")]
    [HttpGet("admin/enrollments")]
    public async Task<ActionResult<IReadOnlyList<EnrollmentDto>>> AdminList(CancellationToken ct)
    {
        var list = await dbContext.Enrollments
            .OrderByDescending(e => e.UpdatedAtUtc ?? e.CreatedAtUtc)
            .Select(e => ToDto(e))
            .ToListAsync(ct);
        return Ok(list);
    }

    [Authorize(Roles = "Admin")]
    [HttpPatch("admin/enrollments/{id:guid}")]
    public async Task<ActionResult<EnrollmentDto>> AdminDecide(Guid id, DecideEnrollmentRequest request, CancellationToken ct)
    {
        var status = (request.Status ?? string.Empty).Trim().ToLowerInvariant();
        if (status != "approved" && status != "rejected" && status != "pending")
            return BadRequest(new { message = "Status must be 'approved', 'rejected' or 'pending'." });

        if ((request.CouponCode?.Length ?? 0) > 120)
            return BadRequest(new { message = "Coupon code must be 120 characters or fewer." });
        if ((request.AdminNote?.Length ?? 0) > 2000)
            return BadRequest(new { message = "Note must be 2,000 characters or fewer." });

        var enrollment = await dbContext.Enrollments.SingleOrDefaultAsync(e => e.Id == id, ct);
        if (enrollment is null) return NotFound();

        enrollment.Status = status;
        enrollment.CouponCode = string.IsNullOrWhiteSpace(request.CouponCode) ? null : request.CouponCode.Trim();
        enrollment.AdminNote = string.IsNullOrWhiteSpace(request.AdminNote) ? null : request.AdminNote.Trim();
        enrollment.DecidedAtUtc = status == "pending" ? null : DateTime.UtcNow;

        await dbContext.SaveChangesAsync(ct);
        return Ok(ToDto(enrollment));
    }

    [Authorize(Roles = "Admin")]
    [HttpDelete("admin/enrollments/{id:guid}")]
    public async Task<IActionResult> AdminDelete(Guid id, CancellationToken ct)
    {
        var enrollment = await dbContext.Enrollments.SingleOrDefaultAsync(e => e.Id == id, ct);
        if (enrollment is null) return NotFound();
        dbContext.Enrollments.Remove(enrollment);
        await dbContext.SaveChangesAsync(ct);
        return NoContent();
    }

    // ───────────────────────── helpers ─────────────────────────

    private Guid? CurrentCustomerId()
    {
        var sub = User.FindFirstValue(JwtRegisteredClaimNames.Sub)
               ?? User.FindFirstValue(ClaimTypes.NameIdentifier);
        return Guid.TryParse(sub, out var id) ? id : null;
    }

    private static EnrollmentDto ToDto(Enrollment e) =>
        new(e.Id, e.CustomerId, e.CustomerName, e.CustomerEmail,
            e.CourseId, e.CourseTitle, e.CourseSlug,
            e.Status, e.Message, e.CouponCode, e.AdminNote,
            e.DecidedAtUtc, e.CreatedAtUtc);
}
