namespace Rakan.Application.Sitemap;

public sealed record SitemapEntryDto(string Title, string Path, DateTime? LastModifiedUtc = null, string? Category = null);

public sealed record SitemapDto(IReadOnlyList<SitemapEntryDto> Pages, IReadOnlyList<SitemapEntryDto> Courses);
