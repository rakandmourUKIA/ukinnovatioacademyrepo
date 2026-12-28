using System.Xml.Linq;
using Microsoft.AspNetCore.Mvc;
using Microsoft.EntityFrameworkCore;
using Microsoft.Extensions.Configuration;
using Rakan.Api.Controllers;
using Rakan.Application.Sitemap;
using Rakan.Domain.Entities;
using Rakan.Infrastructure.Persistence;
using Xunit;

namespace Rakan.Tests;

public sealed class SitemapTests
{
    private static ApplicationDbContext Database() => new(new DbContextOptionsBuilder<ApplicationDbContext>()
        .UseInMemoryDatabase(Guid.NewGuid().ToString()).Options);

    private static SitemapController Controller(ApplicationDbContext db, string? origin = null)
    {
        var config = new ConfigurationBuilder().AddInMemoryCollection(origin is null
            ? [] : new Dictionary<string, string?> { ["Site:BaseUrl"] = origin }).Build();
        return new SitemapController(db, config);
    }

    private static async Task<SitemapDto> Read(SitemapController controller) =>
        Assert.IsType<SitemapDto>(Assert.IsType<OkObjectResult>((await controller.Get(default)).Result).Value);

    [Fact]
    public async Task Json_ListsOnlyPublicPagesAndCoursesWithoutChangingData()
    {
        using var db = Database();
        var modified = new DateTime(2026, 12, 20, 12, 0, 0, DateTimeKind.Utc);
        db.ContentPages.AddRange(
            new ContentPage { Title = "About the academy", Slug = "about", Status = "published", UpdatedAtUtc = modified },
            new ContentPage { Title = "Our clients", Slug = "our-clients", Status = "published" },
            new ContentPage { Title = "Private draft", Slug = "private-draft", Status = "draft" },
            new ContentPage { Title = "Unpublished contact", Slug = "contact", Status = "draft" });
        db.Courses.Add(new Course { Title = "Public course", Slug = "public-course", Category = "AI", ImageUrl = "private-image-payload", UpdatedAtUtc = modified });
        await db.SaveChangesAsync();
        var data = await Read(Controller(db));

        Assert.Contains(data.Pages, page => page.Path == "/about" && page.Title == "About the academy" && page.LastModifiedUtc == modified);
        Assert.Contains(data.Pages, page => page.Path == "/p/our-clients");
        Assert.Contains(data.Pages, page => page.Path == "/sitemap");
        Assert.DoesNotContain(data.Pages, page => page.Path.Contains("private-draft") || page.Path == "/contact" || page.Path == "/p/about");
        Assert.Equal(new SitemapEntryDto("Public course", "/courses/public-course", modified, "AI"), Assert.Single(data.Courses));
        Assert.Equal(4, await db.ContentPages.CountAsync());
        Assert.False(db.ChangeTracker.HasChanges());
    }

    [Fact]
    public async Task EmptyDatabase_StillListsRealStaticPagesButNeverPrivateRoutes()
    {
        using var db = Database();
        var data = await Read(Controller(db));
        Assert.Empty(data.Courses);
        Assert.Equal(7, data.Pages.Count);
        Assert.Equal("/", data.Pages[0].Path);
        Assert.Equal(data.Pages.Count, data.Pages.Select(page => page.Path).Distinct().Count());
        Assert.DoesNotContain(data.Pages, page => new[] { "/admin", "/login", "/signup", "/dashboard", "/forgot-password" }.Contains(page.Path));
        Assert.All(data.Pages, page => Assert.Null(page.LastModifiedUtc));
    }

    [Fact]
    public async Task PublishAndCourseChanges_AppearAutomatically()
    {
        using var db = Database();
        var page = new ContentPage { Title = "New page", Slug = "new-page", Status = "draft" };
        db.ContentPages.Add(page);
        await db.SaveChangesAsync();
        var controller = Controller(db);
        Assert.DoesNotContain((await Read(controller)).Pages, entry => entry.Path == "/p/new-page");
        page.Status = "published";
        db.Courses.Add(new Course { Title = "New course", Slug = "new-course" });
        await db.SaveChangesAsync();
        var published = await Read(controller);
        Assert.Contains(published.Pages, entry => entry.Path == "/p/new-page");
        Assert.Single(published.Courses);
        page.Status = "draft";
        await db.SaveChangesAsync();
        Assert.DoesNotContain((await Read(controller)).Pages, entry => entry.Path == "/p/new-page");
    }

    [Fact]
    public async Task Xml_UsesNamespaceCanonicalOriginEncodedPathsAndActualModifiedDates()
    {
        using var db = Database();
        db.Courses.Add(new Course { Title = "Data & analytics", Slug = "data & analytics", UpdatedAtUtc = new DateTime(2026, 12, 21, 10, 0, 0, DateTimeKind.Utc) });
        await db.SaveChangesAsync();
        var result = await Controller(db, "https://academy.example.test:8443/").Xml(default);
        Assert.Equal("application/xml; charset=utf-8", result.ContentType);
        var xml = XDocument.Parse(result.Content!);
        XNamespace ns = "http://www.sitemaps.org/schemas/sitemap/0.9";
        Assert.Equal(ns + "urlset", xml.Root!.Name);
        var urls = xml.Root.Elements(ns + "url").ToArray();
        Assert.Equal(8, urls.Length);
        Assert.All(urls, url => Assert.StartsWith("https://academy.example.test:8443/", url.Element(ns + "loc")!.Value));
        var course = Assert.Single(urls, url => url.Element(ns + "loc")!.Value.Contains("/courses/"));
        Assert.Equal("https://academy.example.test:8443/courses/data%20%26%20analytics", course.Element(ns + "loc")!.Value);
        Assert.Equal("2026-12-21", course.Element(ns + "lastmod")!.Value);
        Assert.Null(urls[0].Element(ns + "lastmod"));
    }

    [Fact]
    public void Robots_AdvertisesTheSameCanonicalSitemapAndExcludesPrivatePaths()
    {
        using var db = Database();
        var result = Controller(db).Robots();
        Assert.Equal("text/plain; charset=utf-8", result.ContentType);
        Assert.Contains("Sitemap: https://ukinnovationacademy.co.uk/sitemap.xml\n", result.Content);
        Assert.Contains("Disallow: /admin\n", result.Content);
        Assert.Contains("Disallow: /api/\n", result.Content);
        Assert.DoesNotContain("Disallow: /sitemap", result.Content);
    }

    [Theory]
    [InlineData("javascript:alert(1)")]
    [InlineData("/relative")]
    [InlineData("https://example.test/subpath")]
    [InlineData("https://example.test/?query=value")]
    [InlineData("https://example.test/#fragment")]
    [InlineData("https://user:password@example.test/")]
    public async Task Xml_RejectsInvalidCanonicalOrigins(string origin)
    {
        using var db = Database();
        await Assert.ThrowsAsync<InvalidOperationException>(() => Controller(db, origin).Xml(default));
    }
}
