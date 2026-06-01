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

    [Authorize]
    [HttpPost]
    public async Task<ActionResult<CourseDto>> Create(CreateCourseRequest request, CancellationToken cancellationToken)
    {
        var course = new Course
        {
            Title = request.Title.Trim(),
            Slug = request.Slug.Trim(),
            Tagline = (request.Tagline ?? string.Empty).Trim(),
            Summary = (request.Summary ?? string.Empty).Trim(),
            Category = request.Category.Trim(),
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

    [Authorize]
    [HttpPut("{id:guid}")]
    public async Task<ActionResult<CourseDto>> Update(Guid id, UpdateCourseRequest request, CancellationToken cancellationToken)
    {
        var course = await dbContext.Courses.SingleOrDefaultAsync(candidate => candidate.Id == id, cancellationToken);
        if (course is null)
        {
            return NotFound();
        }

        course.Title = request.Title.Trim();
        course.Slug = request.Slug.Trim();
        course.Tagline = (request.Tagline ?? string.Empty).Trim();
        course.Summary = (request.Summary ?? string.Empty).Trim();
        course.Category = request.Category.Trim();
        course.Price = request.Price;
        course.DurationHours = request.DurationHours;
        course.IsFeatured = request.IsFeatured;
        course.ShowPrice = request.ShowPrice;
        course.ImageUrl = string.IsNullOrWhiteSpace(request.ImageUrl) ? null : request.ImageUrl;

        await dbContext.SaveChangesAsync(cancellationToken);
        return Ok(ToDto(course));
    }

    [Authorize]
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
