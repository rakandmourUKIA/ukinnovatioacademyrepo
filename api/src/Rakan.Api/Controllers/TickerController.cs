using Microsoft.AspNetCore.Authorization;
using Microsoft.AspNetCore.Mvc;
using Microsoft.EntityFrameworkCore;
using Rakan.Application.Abstractions;
using Rakan.Application.Ticker;
using Rakan.Domain.Entities;

namespace Rakan.Api.Controllers;

[ApiController]
[Route("api/ticker")]
public sealed class TickerController(IApplicationDbContext dbContext) : ControllerBase
{
    [HttpGet]
    public async Task<ActionResult<IReadOnlyList<TickerItemDto>>> GetAll(CancellationToken cancellationToken)
    {
        var items = await dbContext.TickerItems
            .OrderBy(item => item.SortOrder)
            .ThenBy(item => item.Text)
            .Select(item => ToDto(item))
            .ToListAsync(cancellationToken);

        return Ok(items);
    }

    [HttpGet("{id:guid}")]
    public async Task<ActionResult<TickerItemDto>> GetById(Guid id, CancellationToken cancellationToken)
    {
        var item = await dbContext.TickerItems
            .Where(candidate => candidate.Id == id)
            .Select(candidate => ToDto(candidate))
            .SingleOrDefaultAsync(cancellationToken);

        return item is null ? NotFound() : Ok(item);
    }

    [Authorize(Roles = "Admin")]
    [HttpPost]
    public async Task<ActionResult<TickerItemDto>> Create(CreateTickerItemRequest request, CancellationToken cancellationToken)
    {
        var error = Validate(request.Text, request.SortOrder);
        if (error is not null) return BadRequest(new { message = error });
        var item = new TickerItem
        {
            Text = request.Text.Trim(),
            SortOrder = request.SortOrder
        };

        dbContext.TickerItems.Add(item);
        await dbContext.SaveChangesAsync(cancellationToken);

        return CreatedAtAction(nameof(GetById), new { id = item.Id }, ToDto(item));
    }

    [Authorize(Roles = "Admin")]
    [HttpPut("{id:guid}")]
    public async Task<ActionResult<TickerItemDto>> Update(Guid id, UpdateTickerItemRequest request, CancellationToken cancellationToken)
    {
        var item = await dbContext.TickerItems.SingleOrDefaultAsync(candidate => candidate.Id == id, cancellationToken);
        if (item is null)
        {
            return NotFound();
        }

        var error = Validate(request.Text, request.SortOrder);
        if (error is not null) return BadRequest(new { message = error });
        item.Text = request.Text.Trim();
        item.SortOrder = request.SortOrder;

        await dbContext.SaveChangesAsync(cancellationToken);
        return Ok(ToDto(item));
    }

    [Authorize(Roles = "Admin")]
    [HttpDelete("{id:guid}")]
    public async Task<IActionResult> Delete(Guid id, CancellationToken cancellationToken)
    {
        var item = await dbContext.TickerItems.SingleOrDefaultAsync(candidate => candidate.Id == id, cancellationToken);
        if (item is null)
        {
            return NotFound();
        }

        dbContext.TickerItems.Remove(item);
        await dbContext.SaveChangesAsync(cancellationToken);
        return NoContent();
    }

    private static string? Validate(string? text, int sortOrder)
    {
        if (string.IsNullOrWhiteSpace(text)) return "Tagline text is required.";
        if (text.Trim().Length > 200) return "Tagline must be 200 characters or fewer.";
        if (sortOrder < 0) return "Sort order cannot be negative.";
        return null;
    }

    private static TickerItemDto ToDto(TickerItem item) =>
        new(item.Id, item.Text, item.SortOrder);
}
