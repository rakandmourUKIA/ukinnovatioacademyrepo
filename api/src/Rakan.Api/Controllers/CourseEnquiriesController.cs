using Microsoft.AspNetCore.Authorization;
using Microsoft.AspNetCore.Mvc;
using Microsoft.EntityFrameworkCore;
using Rakan.Application.Abstractions;
using Rakan.Application.Courses;
using Rakan.Domain.Entities;

namespace Rakan.Api.Controllers;

[ApiController]
[Route("api")]
public sealed class CourseEnquiriesController(IApplicationDbContext dbContext) : ControllerBase
{
    [HttpPost("courses/{slug}/enquiries")]
    public async Task<ActionResult<CourseEnquiryDto>> Submit(string slug, CreateCourseEnquiryRequest request, CancellationToken cancellationToken)
    {
        var course = await dbContext.Courses.SingleOrDefaultAsync(c => c.Slug == slug, cancellationToken);
        if (course is null) return NotFound(new { message = "Course not found." });

        if (string.IsNullOrWhiteSpace(request.Name) ||
            string.IsNullOrWhiteSpace(request.Email) ||
            string.IsNullOrWhiteSpace(request.Phone) ||
            string.IsNullOrWhiteSpace(request.Message))
        {
            return BadRequest(new { message = "Name, email, phone and message are required." });
        }

        var enquiry = new CourseEnquiry
        {
            CourseId = course.Id,
            CourseTitle = course.Title,
            CourseSlug = course.Slug,
            Name = request.Name.Trim(),
            Email = request.Email.Trim(),
            Phone = request.Phone.Trim(),
            Message = request.Message.Trim()
        };

        dbContext.CourseEnquiries.Add(enquiry);
        await dbContext.SaveChangesAsync(cancellationToken);

        return Ok(ToDto(enquiry));
    }

    [Authorize(Roles = "Admin")]
    [HttpGet("course-enquiries")]
    public async Task<ActionResult<IReadOnlyList<CourseEnquiryDto>>> GetAll(CancellationToken cancellationToken)
    {
        var list = await dbContext.CourseEnquiries
            .OrderByDescending(e => e.CreatedAtUtc)
            .Select(e => ToDto(e))
            .ToListAsync(cancellationToken);

        return Ok(list);
    }

    [Authorize(Roles = "Admin")]
    [HttpDelete("course-enquiries/{id:guid}")]
    public async Task<IActionResult> Delete(Guid id, CancellationToken cancellationToken)
    {
        var enquiry = await dbContext.CourseEnquiries.SingleOrDefaultAsync(e => e.Id == id, cancellationToken);
        if (enquiry is null) return NotFound();

        dbContext.CourseEnquiries.Remove(enquiry);
        await dbContext.SaveChangesAsync(cancellationToken);
        return NoContent();
    }

    private static CourseEnquiryDto ToDto(CourseEnquiry e) =>
        new(e.Id, e.CourseId, e.CourseTitle, e.CourseSlug, e.Name, e.Email, e.Phone, e.Message, e.CreatedAtUtc);
}
