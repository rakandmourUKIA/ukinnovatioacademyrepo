namespace Rakan.Application.Pages;

public sealed record PageContentDto(Guid Id, string PageKey, string ContentJson);

public sealed record UpsertPageContentRequest(string ContentJson);

public sealed record PageSummaryDto(string PageKey, DateTime? UpdatedAtUtc);
