using Microsoft.AspNetCore.Authorization;
using Microsoft.AspNetCore.Mvc;
using Microsoft.EntityFrameworkCore;
using Rakan.Application.Abstractions;
using Rakan.Application.ContentPages;
using Rakan.Domain.Entities;
using System.Text.Json;

namespace Rakan.Api.Controllers;

[ApiController]
[Route("api/content-pages")]
public sealed class ContentPagesController(IApplicationDbContext dbContext) : ControllerBase
{
    private static readonly HashSet<string> FixedSlugs = ["about", "services", "consultancy", "partner", "faq", "our-people", "contact"];
    /// <summary>Admin listing — returns drafts and published.</summary>
    [Authorize(Roles = "Admin")]
    [HttpGet]
    public async Task<ActionResult<IReadOnlyList<ContentPageSummaryDto>>> GetAll(CancellationToken cancellationToken)
    {
        var pages = await dbContext.ContentPages
            .OrderByDescending(p => p.UpdatedAtUtc ?? p.CreatedAtUtc)
            .Select(p => new ContentPageSummaryDto(p.Id, p.Slug, p.Title, p.Status, p.Template, p.CreatedAtUtc, p.UpdatedAtUtc))
            .ToListAsync(cancellationToken);

        return Ok(pages);
    }

    /// <summary>Admin single fetch by id — returns the full blocks JSON.</summary>
    [Authorize(Roles = "Admin")]
    [HttpGet("{id:guid}")]
    public async Task<ActionResult<ContentPageDto>> GetById(Guid id, CancellationToken cancellationToken)
    {
        var page = await dbContext.ContentPages
            .Where(p => p.Id == id)
            .Select(p => ToDto(p))
            .SingleOrDefaultAsync(cancellationToken);

        return page is null ? NotFound() : Ok(page);
    }

    /// <summary>Public fetch by slug — only published pages are returned.</summary>
    [HttpGet("by-slug/{slug}")]
    public async Task<ActionResult<ContentPageDto>> GetBySlug(string slug, CancellationToken cancellationToken)
    {
        var page = await dbContext.ContentPages
            .Where(p => p.Slug == slug && p.Status == "published")
            .Select(p => ToDto(p))
            .SingleOrDefaultAsync(cancellationToken);

        return page is null ? NotFound() : Ok(page);
    }

    [Authorize(Roles = "Admin")]
    [HttpPost]
    public async Task<ActionResult<ContentPageDto>> Create(CreateContentPageRequest request, CancellationToken cancellationToken)
    {
        var title = (request.Title ?? string.Empty).Trim();
        var slug = NormalizeSlug(request.Slug, title);
        var status = NormalizeStatus(request.Status);

        var error = Validate(title, slug) ?? ValidateContent(request.Template, request.SeoTitle, request.SeoDescription, request.BlocksJson);
        if (error is not null) return BadRequest(new { message = error });

        if (await dbContext.ContentPages.AnyAsync(p => p.Slug == slug, cancellationToken))
            return BadRequest(new { message = $"The slug \"{slug}\" is already in use." });

        var page = new ContentPage
        {
            Title = title,
            Slug = slug,
            Status = status,
            Template = string.IsNullOrWhiteSpace(request.Template) ? null : request.Template.Trim(),
            SeoTitle = string.IsNullOrWhiteSpace(request.SeoTitle) ? null : request.SeoTitle.Trim(),
            SeoDescription = string.IsNullOrWhiteSpace(request.SeoDescription) ? null : request.SeoDescription.Trim(),
            BlocksJson = string.IsNullOrWhiteSpace(request.BlocksJson) ? "[]" : request.BlocksJson,
        };

        dbContext.ContentPages.Add(page);
        await dbContext.SaveChangesAsync(cancellationToken);

        return CreatedAtAction(nameof(GetById), new { id = page.Id }, ToDto(page));
    }

    [Authorize(Roles = "Admin")]
    [HttpPut("{id:guid}")]
    public async Task<ActionResult<ContentPageDto>> Update(Guid id, UpdateContentPageRequest request, CancellationToken cancellationToken)
    {
        var page = await dbContext.ContentPages.SingleOrDefaultAsync(p => p.Id == id, cancellationToken);
        if (page is null) return NotFound();

        var title = (request.Title ?? string.Empty).Trim();
        var slug = NormalizeSlug(request.Slug, title);
        var status = NormalizeStatus(request.Status);

        if (FixedSlugs.Contains(page.Slug) && page.Slug != slug)
            return BadRequest(new { message = "The address of a built-in site page cannot be changed." });

        var error = Validate(title, slug) ?? ValidateContent(request.Template, request.SeoTitle, request.SeoDescription, request.BlocksJson);
        if (error is not null) return BadRequest(new { message = error });

        if (await dbContext.ContentPages.AnyAsync(p => p.Slug == slug && p.Id != id, cancellationToken))
            return BadRequest(new { message = $"The slug \"{slug}\" is already used by another page." });

        page.Title = title;
        page.Slug = slug;
        page.Status = status;
        page.Template = string.IsNullOrWhiteSpace(request.Template) ? null : request.Template.Trim();
        page.SeoTitle = string.IsNullOrWhiteSpace(request.SeoTitle) ? null : request.SeoTitle.Trim();
        page.SeoDescription = string.IsNullOrWhiteSpace(request.SeoDescription) ? null : request.SeoDescription.Trim();
        page.BlocksJson = string.IsNullOrWhiteSpace(request.BlocksJson) ? "[]" : request.BlocksJson;

        await dbContext.SaveChangesAsync(cancellationToken);
        return Ok(ToDto(page));
    }

    [Authorize(Roles = "Admin")]
    [HttpDelete("{id:guid}")]
    public async Task<IActionResult> Delete(Guid id, CancellationToken cancellationToken)
    {
        var page = await dbContext.ContentPages.SingleOrDefaultAsync(p => p.Id == id, cancellationToken);
        if (page is null) return NotFound();

        if (FixedSlugs.Contains(page.Slug))
            return Conflict(new { message = "Built-in site pages cannot be deleted. Their content can be edited instead." });

        dbContext.ContentPages.Remove(page);
        await dbContext.SaveChangesAsync(cancellationToken);
        return NoContent();
    }

    private static ContentPageDto ToDto(ContentPage p) =>
        new(p.Id, p.Slug, p.Title, p.Status, p.Template, p.SeoTitle, p.SeoDescription, p.BlocksJson, p.CreatedAtUtc, p.UpdatedAtUtc);

    private static string? Validate(string title, string slug)
    {
        if (string.IsNullOrWhiteSpace(title)) return "Page title is required.";
        if (title.Length > 220) return "Page title must be 220 characters or fewer.";
        if (string.IsNullOrWhiteSpace(slug)) return "Slug is required.";
        if (slug.Length > 220) return "Slug must be 220 characters or fewer.";
        foreach (var ch in slug)
        {
            if (!char.IsLetterOrDigit(ch) && ch != '-' && ch != '_')
                return "Slug can only contain letters, numbers, hyphens or underscores.";
        }
        return null;
    }

    private static string? ValidateContent(string? template, string? seoTitle, string? seoDescription, string? blocksJson)
    {
        if ((template?.Trim().Length ?? 0) > 80) return "Template must be 80 characters or fewer.";
        if ((seoTitle?.Trim().Length ?? 0) > 220) return "SEO title must be 220 characters or fewer.";
        if ((seoDescription?.Trim().Length ?? 0) > 500) return "SEO description must be 500 characters or fewer.";
        if (string.IsNullOrWhiteSpace(blocksJson)) return null;
        try
        {
            using var document = JsonDocument.Parse(blocksJson);
            if (document.RootElement.ValueKind != JsonValueKind.Array) return "Page blocks must be a JSON array.";
            var ids = new HashSet<string>(StringComparer.Ordinal);
            foreach (var block in document.RootElement.EnumerateArray())
            {
                if (block.ValueKind != JsonValueKind.Object ||
                    !block.TryGetProperty("id", out var id) || id.ValueKind != JsonValueKind.String || string.IsNullOrWhiteSpace(id.GetString()) ||
                    !block.TryGetProperty("type", out var type) || type.ValueKind != JsonValueKind.String || string.IsNullOrWhiteSpace(type.GetString()) ||
                    !block.TryGetProperty("content", out var content) || content.ValueKind != JsonValueKind.Object)
                    return "Each page block needs an id, type and content object.";
                if (!ids.Add(id.GetString()!)) return "Each page block must have a unique id.";
            }
        }
        catch (JsonException) { return "Page blocks contain invalid JSON."; }
        return null;
    }

    private static string NormalizeStatus(string? raw)
    {
        var status = (raw ?? "draft").Trim().ToLowerInvariant();
        return status == "published" ? "published" : "draft";
    }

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
        }
        return sb.ToString().Trim('-');
    }
}
