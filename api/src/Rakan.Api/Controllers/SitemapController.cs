using System.Globalization;
using System.Xml.Linq;
using Microsoft.AspNetCore.Mvc;
using Microsoft.EntityFrameworkCore;
using Rakan.Application.Abstractions;
using Rakan.Application.Sitemap;

namespace Rakan.Api.Controllers;

[ApiController]
[Route("api/sitemap")]
public sealed class SitemapController(IApplicationDbContext dbContext, IConfiguration configuration) : ControllerBase
{
    private static readonly HashSet<string> FixedPageSlugs = ["about", "services", "consultancy", "partner", "faq", "our-people", "contact"];
    private static readonly SitemapEntryDto[] CorePages =
    [
        new("Home", "/"),
        new("Courses", "/courses"),
        new("Certificates", "/certificates"),
        new("Organisations we serve", "/sectors"),
        new("Global presence", "/presence"),
        new("Visitor map", "/visitor-map"),
        new("Sitemap", "/sitemap")
    ];

    [HttpGet]
    [ResponseCache(Duration = 60)]
    public async Task<ActionResult<SitemapDto>> Get(CancellationToken cancellationToken) =>
        Ok(await ReadSitemap(cancellationToken));

    [HttpGet("/api/sitemap.xml")]
    [Produces("application/xml")]
    [ResponseCache(Duration = 60)]
    public async Task<ContentResult> Xml(CancellationToken cancellationToken)
    {
        var origin = SiteOrigin();
        var sitemap = await ReadSitemap(cancellationToken);
        XNamespace ns = "http://www.sitemaps.org/schemas/sitemap/0.9";
        var document = new XDocument(new XElement(ns + "urlset",
            sitemap.Pages.Concat(sitemap.Courses).Select(entry => new XElement(ns + "url",
                new XElement(ns + "loc", origin + entry.Path),
                entry.LastModifiedUtc is { } modified
                    ? new XElement(ns + "lastmod", modified.ToString("yyyy-MM-dd", CultureInfo.InvariantCulture))
                    : null))));
        return Content("<?xml version=\"1.0\" encoding=\"UTF-8\"?>\n" + document.ToString(), "application/xml; charset=utf-8");
    }

    [HttpGet("/api/robots.txt")]
    [Produces("text/plain")]
    [ResponseCache(Duration = 300)]
    public ContentResult Robots() => Content(
        "User-agent: *\nAllow: /\nDisallow: /admin\nDisallow: /dashboard\nDisallow: /login\nDisallow: /signup\nDisallow: /forgot-password\nDisallow: /api/\n\nSitemap: " + SiteOrigin() + "/sitemap.xml\n",
        "text/plain; charset=utf-8");

    private async Task<SitemapDto> ReadSitemap(CancellationToken cancellationToken)
    {
        // Project only public link metadata, never CMS blocks, images or customer records.
        var publishedPages = await dbContext.ContentPages.AsNoTracking()
            .Where(page => page.Status == "published")
            .Select(page => new { page.Title, page.Slug, Modified = page.UpdatedAtUtc ?? page.CreatedAtUtc })
            .ToListAsync(cancellationToken);
        var courses = await dbContext.Courses.AsNoTracking()
            .Select(course => new { course.Title, course.Slug, course.Category, Modified = course.UpdatedAtUtc ?? course.CreatedAtUtc })
            .ToListAsync(cancellationToken);

        var pages = CorePages.Concat(publishedPages.Where(page => !string.IsNullOrWhiteSpace(page.Slug))
                .Select(page => new SitemapEntryDto(page.Title,
                    (FixedPageSlugs.Contains(page.Slug) ? "/" : "/p/") + Uri.EscapeDataString(page.Slug), page.Modified)))
            .DistinctBy(page => page.Path, StringComparer.Ordinal)
            .OrderBy(page => page.Path == "/" ? 0 : 1)
            .ThenBy(page => page.Title, StringComparer.OrdinalIgnoreCase)
            .ToArray();
        var courseLinks = courses.Where(course => !string.IsNullOrWhiteSpace(course.Slug))
            .Select(course => new SitemapEntryDto(course.Title, "/courses/" + Uri.EscapeDataString(course.Slug), course.Modified, course.Category))
            .DistinctBy(course => course.Path, StringComparer.Ordinal)
            .OrderBy(course => course.Category, StringComparer.OrdinalIgnoreCase)
            .ThenBy(course => course.Title, StringComparer.OrdinalIgnoreCase)
            .ToArray();
        return new SitemapDto(pages, courseLinks);
    }

    private string SiteOrigin()
    {
        var configured = configuration["Site:BaseUrl"] ?? "https://ukinnovationacademy.co.uk";
        if (!Uri.TryCreate(configured, UriKind.Absolute, out var uri) ||
            (uri.Scheme != Uri.UriSchemeHttps && uri.Scheme != Uri.UriSchemeHttp) ||
            uri.AbsolutePath != "/" || uri.Query.Length != 0 || uri.Fragment.Length != 0 || uri.UserInfo.Length != 0)
            throw new InvalidOperationException("Site:BaseUrl must be an absolute HTTP(S) origin without credentials, a path, query or fragment.");
        return uri.GetLeftPart(UriPartial.Authority);
    }
}
