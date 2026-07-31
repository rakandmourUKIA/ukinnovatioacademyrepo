namespace Rakan.Application.Navigation;

public sealed record NavItemDto(
    Guid Id,
    string Label,
    string Path,
    string Location,
    string? Group,
    int SortOrder,
    bool IsVisible,
    bool OpensInNewTab);

public sealed record CreateNavItemRequest(
    string Label,
    string Path,
    string? Location,
    string? Group,
    int? SortOrder,
    bool? IsVisible,
    bool? OpensInNewTab);

public sealed record UpdateNavItemRequest(
    string Label,
    string Path,
    string? Location,
    string? Group,
    int? SortOrder,
    bool? IsVisible,
    bool? OpensInNewTab);

/// <summary>Ids in their new display order. Positions are rewritten to 1..n.</summary>
public sealed record ReorderNavItemsRequest(IReadOnlyList<Guid> OrderedIds);
