namespace Rakan.Application.ContentPages;

public sealed record ContentPageSummaryDto(
    Guid Id,
    string Slug,
    string Title,
    string Status,
    string? Template,
    DateTime CreatedAtUtc,
    DateTime? UpdatedAtUtc);

public sealed record ContentPageDto(
    Guid Id,
    string Slug,
    string Title,
    string Status,
    string? Template,
    string? SeoTitle,
    string? SeoDescription,
    string BlocksJson,
    DateTime CreatedAtUtc,
    DateTime? UpdatedAtUtc);

public sealed record CreateContentPageRequest(
    string Slug,
    string Title,
    string Status,
    string? Template,
    string? SeoTitle,
    string? SeoDescription,
    string? BlocksJson);

public sealed record UpdateContentPageRequest(
    string Slug,
    string Title,
    string Status,
    string? Template,
    string? SeoTitle,
    string? SeoDescription,
    string? BlocksJson);
