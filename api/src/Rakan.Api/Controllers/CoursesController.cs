using Microsoft.AspNetCore.Authorization;
using Microsoft.AspNetCore.Mvc;
using Microsoft.EntityFrameworkCore;
using Rakan.Application.Abstractions;
using Rakan.Application.Courses;
using Rakan.Domain.Entities;

namespace Rakan.Api.Controllers;

[ApiController]
[Route("api/courses")]
public sealed class CoursesController(IApplicationDbContext dbContext) : ControllerBase
{
    [HttpGet]
    public async Task<ActionResult<IReadOnlyList<CourseDto>>> GetAll(CancellationToken cancellationToken)
    {
        var courses = await dbContext.Courses
            .OrderByDescending(course => course.IsFeatured)
            .ThenBy(course => course.Title)
            .Select(course => ToDto(course))
            .ToListAsync(cancellationToken);

        return Ok(courses);
    }

    [HttpGet("{id:guid}")]
    public async Task<ActionResult<CourseDto>> GetById(Guid id, CancellationToken cancellationToken)
    {
        var course = await dbContext.Courses
            .Where(candidate => candidate.Id == id)
            .Select(candidate => ToDto(candidate))
            .SingleOrDefaultAsync(cancellationToken);

        return course is null ? NotFound() : Ok(course);
    }

    [HttpGet("by-slug/{slug}")]
    public async Task<ActionResult<CourseDto>> GetBySlug(string slug, CancellationToken cancellationToken)
    {
        var course = await dbContext.Courses
            .Where(candidate => candidate.Slug == slug)
            .Select(candidate => ToDto(candidate))
            .SingleOrDefaultAsync(cancellationToken);

        return course is null ? NotFound() : Ok(course);
    }

    [Authorize(Roles = "Admin")]
    [HttpPost]
    public async Task<ActionResult<CourseDto>> Create(CreateCourseRequest request, CancellationToken cancellationToken)
    {
        var title = (request.Title ?? string.Empty).Trim();
        var slug = NormalizeSlug(request.Slug, title);
        var category = (request.Category ?? string.Empty).Trim();

        var error = Validate(title, slug, category, request.Tagline, request.Summary, request.Price, request.DurationHours);
        if (error is not null) return BadRequest(new { message = error });

        if (await dbContext.Courses.AnyAsync(c => c.Slug == slug, cancellationToken))
        {
            return BadRequest(new { message = $"The slug \"{slug}\" is already used by another course. Pick a different one." });
        }

        var course = new Course
        {
            Title = title,
            Slug = slug,
            Tagline = (request.Tagline ?? string.Empty).Trim(),
            Summary = (request.Summary ?? string.Empty).Trim(),
            Category = category,
            Price = request.Price,
            DurationHours = request.DurationHours,
            IsFeatured = request.IsFeatured,
            ShowPrice = request.ShowPrice,
            ImageUrl = string.IsNullOrWhiteSpace(request.ImageUrl) ? null : request.ImageUrl
        };

        dbContext.Courses.Add(course);
        await dbContext.SaveChangesAsync(cancellationToken);

        return CreatedAtAction(nameof(GetById), new { id = course.Id }, ToDto(course));
    }

    [Authorize(Roles = "Admin")]
    [HttpPut("{id:guid}")]
    public async Task<ActionResult<CourseDto>> Update(Guid id, UpdateCourseRequest request, CancellationToken cancellationToken)
    {
        var course = await dbContext.Courses.SingleOrDefaultAsync(candidate => candidate.Id == id, cancellationToken);
        if (course is null)
        {
            return NotFound();
        }

        var title = (request.Title ?? string.Empty).Trim();
        var slug = NormalizeSlug(request.Slug, title);
        var category = (request.Category ?? string.Empty).Trim();

        var error = Validate(title, slug, category, request.Tagline, request.Summary, request.Price, request.DurationHours);
        if (error is not null) return BadRequest(new { message = error });

        if (await dbContext.Courses.AnyAsync(c => c.Slug == slug && c.Id != id, cancellationToken))
        {
            return BadRequest(new { message = $"The slug \"{slug}\" is already used by another course. Pick a different one." });
        }

        course.Title = title;
        course.Slug = slug;
        course.Tagline = (request.Tagline ?? string.Empty).Trim();
        course.Summary = (request.Summary ?? string.Empty).Trim();
        course.Category = category;
        course.Price = request.Price;
        course.DurationHours = request.DurationHours;
        course.IsFeatured = request.IsFeatured;
        course.ShowPrice = request.ShowPrice;
        course.ImageUrl = string.IsNullOrWhiteSpace(request.ImageUrl) ? null : request.ImageUrl;

        await dbContext.SaveChangesAsync(cancellationToken);
        return Ok(ToDto(course));
    }

    /// <summary>
    /// Returns null if every field passes; otherwise a single user-facing
    /// message describing the first problem. The DB has matching limits on
    /// these columns, so without this check EF would throw a 500.
    /// </summary>
    private static string? Validate(string title, string slug, string category, string? tagline, string? summary, decimal price, int durationHours)
    {
        if (string.IsNullOrWhiteSpace(title)) return "Title is required.";
        if (title.Length > 160) return "Title must be 160 characters or fewer.";
        if (string.IsNullOrWhiteSpace(slug)) return "Slug is required.";
        if (slug.Length > 180) return "Slug must be 180 characters or fewer.";
        foreach (var ch in slug)
        {
            if (!char.IsLetterOrDigit(ch) && ch != '-' && ch != '_')
                return "Slug can only contain letters, numbers, hyphens or underscores (no spaces or punctuation).";
        }
        if (string.IsNullOrWhiteSpace(category)) return "Category is required.";
        if (category.Length > 120) return "Category must be 120 characters or fewer.";
        if ((tagline ?? string.Empty).Length > 320) return "Tagline must be 320 characters or fewer.";
        if (string.IsNullOrWhiteSpace(summary)) return "Description is required.";
        if (price < 0) return "Price cannot be negative.";
        if (price > 99999999.99m) return "Price cannot exceed 99,999,999.99.";
        if (durationHours < 0) return "Duration cannot be negative.";
        return null;
    }

    /// <summary>
    /// If the admin left Slug blank, derive one from the title so they aren't
    /// forced to think about URL-safe characters.
    /// </summary>
    private static string NormalizeSlug(string? raw, string fallbackTitle)
    {
        var source = string.IsNullOrWhiteSpace(raw) ? fallbackTitle : raw;
        source = (source ?? string.Empty).Trim().ToLowerInvariant();
        var sb = new System.Text.StringBuilder(source.Length);
        var lastWasHyphen = false;
        foreach (var ch in source)
        {
            if (char.IsLetterOrDigit(ch))
            {
                sb.Append(ch);
                lastWasHyphen = false;
            }
            else if (ch == '-' || ch == '_')
            {
                sb.Append(ch);
                lastWasHyphen = ch == '-';
            }
            else if (char.IsWhiteSpace(ch) || ch == '/' || ch == '\\')
            {
                if (!lastWasHyphen) { sb.Append('-'); lastWasHyphen = true; }
            }
            // any other char (punctuation, accents) silently dropped
        }
        return sb.ToString().Trim('-');
    }

    [Authorize(Roles = "Admin")]
    [HttpDelete("{id:guid}")]
    public async Task<IActionResult> Delete(Guid id, CancellationToken cancellationToken)
    {
        var course = await dbContext.Courses.SingleOrDefaultAsync(candidate => candidate.Id == id, cancellationToken);
        if (course is null)
        {
            return NotFound();
        }

        dbContext.Courses.Remove(course);
        await dbContext.SaveChangesAsync(cancellationToken);
        return NoContent();
    }

    private static CourseDto ToDto(Course course) =>
        new(course.Id, course.Title, course.Slug, course.Tagline, course.Summary, course.Category, course.Price, course.DurationHours, course.IsFeatured, course.ShowPrice, course.ImageUrl);
}
