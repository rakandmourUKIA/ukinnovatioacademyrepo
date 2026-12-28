using Microsoft.AspNetCore.Authorization;
using Microsoft.AspNetCore.Mvc;
using Microsoft.EntityFrameworkCore;
using Rakan.Application.Abstractions;
using Rakan.Application.Pages;
using Rakan.Domain.Entities;
using System.Text.Json;

namespace Rakan.Api.Controllers;

[ApiController]
[Route("api/pages")]
public sealed class PagesController(IApplicationDbContext dbContext) : ControllerBase
{
    [HttpGet]
    public async Task<ActionResult<IReadOnlyList<PageSummaryDto>>> List(CancellationToken cancellationToken)
    {
        var pages = await dbContext.PageContents
            .OrderBy(p => p.PageKey)
            .Select(p => new PageSummaryDto(p.PageKey, p.UpdatedAtUtc))
            .ToListAsync(cancellationToken);
        return Ok(pages);
    }

    [HttpGet("{key}")]
    public async Task<ActionResult<PageContentDto>> Get(string key, CancellationToken cancellationToken)
    {
        var page = await dbContext.PageContents
            .Where(p => p.PageKey == key)
            .Select(p => new PageContentDto(p.Id, p.PageKey, p.ContentJson))
            .SingleOrDefaultAsync(cancellationToken);

        return page is null ? NotFound() : Ok(page);
    }

    [Authorize(Roles = "Admin")]
    [HttpPut("{key}")]
    public async Task<ActionResult<PageContentDto>> Upsert(string key, UpsertPageContentRequest request, CancellationToken cancellationToken)
    {
        var contentJson = request.ContentJson ?? string.Empty;
        try
        {
            using var document = JsonDocument.Parse(contentJson);
            if (document.RootElement.ValueKind != JsonValueKind.Object)
                return BadRequest(new { message = "Page content must be a JSON object." });
            if (document.RootElement.TryGetProperty("_sections", out var sections))
            {
                if (sections.ValueKind != JsonValueKind.String) return BadRequest(new { message = "Custom sections must be stored as JSON text." });
                using var sectionDocument = JsonDocument.Parse(sections.GetString() ?? "[]");
                if (sectionDocument.RootElement.ValueKind != JsonValueKind.Array || sectionDocument.RootElement.EnumerateArray().Any(s => s.ValueKind != JsonValueKind.Object))
                    return BadRequest(new { message = "Custom sections must be an array of objects." });
            }
        }
        catch (JsonException) { return BadRequest(new { message = "Page content contains invalid JSON." }); }

        var page = await dbContext.PageContents.SingleOrDefaultAsync(p => p.PageKey == key, cancellationToken);
        if (page is null)
        {
            page = new PageContent { PageKey = key, ContentJson = contentJson };
            dbContext.PageContents.Add(page);
        }
        else
        {
            page.ContentJson = contentJson;
        }
        await dbContext.SaveChangesAsync(cancellationToken);
        return Ok(new PageContentDto(page.Id, page.PageKey, page.ContentJson));
    }
}
