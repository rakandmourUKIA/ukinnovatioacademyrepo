using Microsoft.AspNetCore.Authorization;
using Microsoft.AspNetCore.Mvc;
using Microsoft.EntityFrameworkCore;
using Rakan.Application.Abstractions;
using Rakan.Application.Navigation;
using Rakan.Domain.Entities;

namespace Rakan.Api.Controllers;

[ApiController]
[Route("api/nav-items")]
public sealed class NavItemsController(IApplicationDbContext dbContext) : ControllerBase
{
    /// <summary>Public listing — visible items only, optionally filtered by location.</summary>
    [HttpGet]
    public async Task<ActionResult<IReadOnlyList<NavItemDto>>> GetVisible(
        [FromQuery] string? location,
        CancellationToken cancellationToken)
    {
        var query = dbContext.NavItems.Where(item => item.IsVisible);

        if (!string.IsNullOrWhiteSpace(location))
        {
            var normalized = NormalizeLocation(location);
            query = query.Where(item => item.Location == normalized);
        }

        var items = await query
            .OrderBy(item => item.Location)
            .ThenBy(item => item.SortOrder)
            .ThenBy(item => item.Label)
            .Select(item => ToDto(item))
            .ToListAsync(cancellationToken);

        return Ok(items);
    }

    /// <summary>Admin listing — includes hidden items.</summary>
    [Authorize(Roles = "Admin")]
    [HttpGet("all")]
    public async Task<ActionResult<IReadOnlyList<NavItemDto>>> GetAll(CancellationToken cancellationToken)
    {
        var items = await dbContext.NavItems
            .OrderBy(item => item.Location)
            .ThenBy(item => item.SortOrder)
            .ThenBy(item => item.Label)
            .Select(item => ToDto(item))
            .ToListAsync(cancellationToken);

        return Ok(items);
    }

    [Authorize(Roles = "Admin")]
    [HttpGet("{id:guid}")]
    public async Task<ActionResult<NavItemDto>> GetById(Guid id, CancellationToken cancellationToken)
    {
        var item = await dbContext.NavItems
            .Where(candidate => candidate.Id == id)
            .Select(candidate => ToDto(candidate))
            .SingleOrDefaultAsync(cancellationToken);

        return item is null ? NotFound() : Ok(item);
    }

    [Authorize(Roles = "Admin")]
    [HttpPost]
    public async Task<ActionResult<NavItemDto>> Create(CreateNavItemRequest request, CancellationToken cancellationToken)
    {
        var label = (request.Label ?? string.Empty).Trim();
        var path = NormalizePath(request.Path);
        var location = NormalizeLocation(request.Location);

        var error = Validate(label, path, request.Group, request.SortOrder);
        if (error is not null) return BadRequest(new { message = error });

        // No sort order supplied — drop it at the end of its location.
        var sortOrder = request.SortOrder ?? await NextSortOrderAsync(location, cancellationToken);

        var item = new NavItem
        {
            Label = label,
            Path = path,
            Location = location,
            Group = NormalizeGroup(request.Group, location),
            SortOrder = sortOrder,
            IsVisible = request.IsVisible ?? true,
            OpensInNewTab = request.OpensInNewTab ?? false,
        };

        dbContext.NavItems.Add(item);
        await dbContext.SaveChangesAsync(cancellationToken);

        return CreatedAtAction(nameof(GetById), new { id = item.Id }, ToDto(item));
    }

    [Authorize(Roles = "Admin")]
    [HttpPut("{id:guid}")]
    public async Task<ActionResult<NavItemDto>> Update(Guid id, UpdateNavItemRequest request, CancellationToken cancellationToken)
    {
        var item = await dbContext.NavItems.SingleOrDefaultAsync(candidate => candidate.Id == id, cancellationToken);
        if (item is null) return NotFound();

        var label = (request.Label ?? string.Empty).Trim();
        var path = NormalizePath(request.Path);
        var location = NormalizeLocation(request.Location);

        var error = Validate(label, path, request.Group, request.SortOrder);
        if (error is not null) return BadRequest(new { message = error });

        item.Label = label;
        item.Path = path;
        item.Location = location;
        item.Group = NormalizeGroup(request.Group, location);
        item.SortOrder = request.SortOrder ?? item.SortOrder;
        item.IsVisible = request.IsVisible ?? item.IsVisible;
        item.OpensInNewTab = request.OpensInNewTab ?? item.OpensInNewTab;

        await dbContext.SaveChangesAsync(cancellationToken);
        return Ok(ToDto(item));
    }

    /// <summary>Rewrites SortOrder to 1..n in the order the ids arrive. Ids not found are ignored.</summary>
    [Authorize(Roles = "Admin")]
    [HttpPut("reorder")]
    public async Task<IActionResult> Reorder(ReorderNavItemsRequest request, CancellationToken cancellationToken)
    {
        var ids = request.OrderedIds ?? [];
        if (ids.Count == 0) return NoContent();

        var items = await dbContext.NavItems
            .Where(item => ids.Contains(item.Id))
            .ToListAsync(cancellationToken);

        for (var index = 0; index < ids.Count; index++)
        {
            var item = items.SingleOrDefault(candidate => candidate.Id == ids[index]);
            if (item is not null) item.SortOrder = index + 1;
        }

        await dbContext.SaveChangesAsync(cancellationToken);
        return NoContent();
    }

    [Authorize(Roles = "Admin")]
    [HttpDelete("{id:guid}")]
    public async Task<IActionResult> Delete(Guid id, CancellationToken cancellationToken)
    {
        var item = await dbContext.NavItems.SingleOrDefaultAsync(candidate => candidate.Id == id, cancellationToken);
        if (item is null) return NotFound();

        dbContext.NavItems.Remove(item);
        await dbContext.SaveChangesAsync(cancellationToken);
        return NoContent();
    }

    private async Task<int> NextSortOrderAsync(string location, CancellationToken cancellationToken)
    {
        var max = await dbContext.NavItems
            .Where(item => item.Location == location)
            .Select(item => (int?)item.SortOrder)
            .MaxAsync(cancellationToken);

        return (max ?? 0) + 1;
    }

    private static NavItemDto ToDto(NavItem item) =>
        new(item.Id, item.Label, item.Path, item.Location, item.Group, item.SortOrder, item.IsVisible, item.OpensInNewTab);

    private static string? Validate(string label, string path, string? group, int? sortOrder)
    {
        if (string.IsNullOrWhiteSpace(label)) return "Menu label is required.";
        if (label.Length > 80) return "Menu label must be 80 characters or fewer.";
        if (string.IsNullOrWhiteSpace(path)) return "Link target is required.";
        if (path.Length > 300) return "Link target must be 300 characters or fewer.";
        if ((group?.Length ?? 0) > 80) return "Footer column must be 80 characters or fewer.";
        if (sortOrder < 0) return "Sort order cannot be negative.";
        return null;
    }

    private static string NormalizeLocation(string? raw)
    {
        var location = (raw ?? "header").Trim().ToLowerInvariant();
        return location == "footer" ? "footer" : "header";
    }

    /// <summary>Header links have no columns, so a group is only kept for the footer.</summary>
    private static string? NormalizeGroup(string? raw, string location)
    {
        if (location != "footer") return null;
        return string.IsNullOrWhiteSpace(raw) ? null : raw.Trim();
    }

    /// <summary>
    /// Accepts router paths, absolute URLs, "#", mailto:/tel: links. A bare
    /// "about" is treated as the router path "/about" so the admin doesn't have
    /// to remember the leading slash.
    /// </summary>
    private static string NormalizePath(string? raw)
    {
        var path = (raw ?? string.Empty).Trim();
        if (path.Length == 0) return path;

        if (path.StartsWith('/') || path.StartsWith('#')) return path;

        if (path.StartsWith("http://", StringComparison.OrdinalIgnoreCase)
            || path.StartsWith("https://", StringComparison.OrdinalIgnoreCase)
            || path.StartsWith("mailto:", StringComparison.OrdinalIgnoreCase)
            || path.StartsWith("tel:", StringComparison.OrdinalIgnoreCase))
        {
            return path;
        }

        // "www.example.com" is a destination off-site, not a router path.
        if (path.StartsWith("www.", StringComparison.OrdinalIgnoreCase)) return "https://" + path;

        return "/" + path;
    }
}
