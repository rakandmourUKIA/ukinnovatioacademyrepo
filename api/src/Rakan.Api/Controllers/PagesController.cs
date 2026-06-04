using Microsoft.AspNetCore.Authorization;
using Microsoft.AspNetCore.Mvc;
using Microsoft.EntityFrameworkCore;
using Rakan.Application.Abstractions;
using Rakan.Application.Pages;
using Rakan.Domain.Entities;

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
        var page = await dbContext.PageContents.SingleOrDefaultAsync(p => p.PageKey == key, cancellationToken);
        if (page is null)
        {
            page = new PageContent { PageKey = key, ContentJson = request.ContentJson };
            dbContext.PageContents.Add(page);
        }
        else
        {
            page.ContentJson = request.ContentJson;
        }
        await dbContext.SaveChangesAsync(cancellationToken);
        return Ok(new PageContentDto(page.Id, page.PageKey, page.ContentJson));
    }
}
