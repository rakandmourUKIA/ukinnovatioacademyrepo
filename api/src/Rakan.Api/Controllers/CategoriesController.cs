using Microsoft.AspNetCore.Authorization;
using Microsoft.AspNetCore.Mvc;
using Microsoft.EntityFrameworkCore;
using Rakan.Application.Abstractions;
using Rakan.Application.Categories;
using Rakan.Domain.Entities;

namespace Rakan.Api.Controllers;

[ApiController]
[Route("api/categories")]
public sealed class CategoriesController(IApplicationDbContext dbContext) : ControllerBase
{
    [HttpGet]
    public async Task<ActionResult<IReadOnlyList<CategoryDto>>> GetAll(CancellationToken cancellationToken)
    {
        var categories = await dbContext.Categories
            .OrderBy(category => category.SortOrder)
            .ThenBy(category => category.Name)
            .Select(category => ToDto(category))
            .ToListAsync(cancellationToken);

        return Ok(categories);
    }

    [HttpGet("{id:guid}")]
    public async Task<ActionResult<CategoryDto>> GetById(Guid id, CancellationToken cancellationToken)
    {
        var category = await dbContext.Categories
            .Where(candidate => candidate.Id == id)
            .Select(candidate => ToDto(candidate))
            .SingleOrDefaultAsync(cancellationToken);

        return category is null ? NotFound() : Ok(category);
    }

    [Authorize(Roles = "Admin")]
    [HttpPost]
    public async Task<ActionResult<CategoryDto>> Create(CreateCategoryRequest request, CancellationToken cancellationToken)
    {
        var name = (request.Name ?? string.Empty).Trim();
        var slug = (request.Slug ?? string.Empty).Trim().ToLowerInvariant();
        var error = Validate(name, slug, request.Description, request.SortOrder);
        if (error is not null) return BadRequest(new { message = error });
        if (await dbContext.Categories.AnyAsync(c => c.Slug.ToLower() == slug || c.Name.ToLower() == name.ToLower(), cancellationToken))
            return BadRequest(new { message = "A category with that name or slug already exists." });

        var category = new Category
        {
            Name = name,
            Slug = slug,
            Description = (request.Description ?? string.Empty).Trim(),
            SortOrder = request.SortOrder
        };

        dbContext.Categories.Add(category);
        await dbContext.SaveChangesAsync(cancellationToken);

        return CreatedAtAction(nameof(GetById), new { id = category.Id }, ToDto(category));
    }

    [Authorize(Roles = "Admin")]
    [HttpPut("{id:guid}")]
    public async Task<ActionResult<CategoryDto>> Update(Guid id, UpdateCategoryRequest request, CancellationToken cancellationToken)
    {
        var category = await dbContext.Categories.SingleOrDefaultAsync(candidate => candidate.Id == id, cancellationToken);
        if (category is null)
        {
            return NotFound();
        }

        var name = (request.Name ?? string.Empty).Trim();
        var slug = (request.Slug ?? string.Empty).Trim().ToLowerInvariant();
        var error = Validate(name, slug, request.Description, request.SortOrder);
        if (error is not null) return BadRequest(new { message = error });
        if (await dbContext.Categories.AnyAsync(c => c.Id != id && (c.Slug.ToLower() == slug || c.Name.ToLower() == name.ToLower()), cancellationToken))
            return BadRequest(new { message = "A category with that name or slug already exists." });

        // Courses store the category name, so keep those associations in the same save.
        if (category.Name != name)
        {
            var courses = await dbContext.Courses.Where(c => c.Category == category.Name).ToListAsync(cancellationToken);
            foreach (var course in courses) course.Category = name;
        }
        category.Name = name;
        category.Slug = slug;
        category.Description = (request.Description ?? string.Empty).Trim();
        category.SortOrder = request.SortOrder;

        await dbContext.SaveChangesAsync(cancellationToken);
        return Ok(ToDto(category));
    }

    [Authorize(Roles = "Admin")]
    [HttpDelete("{id:guid}")]
    public async Task<IActionResult> Delete(Guid id, CancellationToken cancellationToken)
    {
        var category = await dbContext.Categories.SingleOrDefaultAsync(candidate => candidate.Id == id, cancellationToken);
        if (category is null)
        {
            return NotFound();
        }

        if (await dbContext.Courses.AnyAsync(c => c.Category == category.Name, cancellationToken))
            return Conflict(new { message = "This category is used by courses. Reassign those courses before deleting it." });

        dbContext.Categories.Remove(category);
        await dbContext.SaveChangesAsync(cancellationToken);
        return NoContent();
    }

    private static string? Validate(string name, string slug, string? description, int sortOrder)
    {
        if (string.IsNullOrWhiteSpace(name)) return "Category name is required.";
        if (name.Length > 120) return "Category name must be 120 characters or fewer.";
        if (string.IsNullOrWhiteSpace(slug)) return "Category slug is required.";
        if (slug.Length > 140) return "Category slug must be 140 characters or fewer.";
        if (slug.Any(c => !char.IsLetterOrDigit(c) && c != '-' && c != '_')) return "Slug can only contain letters, numbers, hyphens and underscores.";
        if ((description?.Length ?? 0) > 600) return "Description must be 600 characters or fewer.";
        if (sortOrder < 0) return "Sort order cannot be negative.";
        return null;
    }

    private static CategoryDto ToDto(Category category) =>
        new(category.Id, category.Name, category.Slug, category.Description, category.SortOrder);
}
