using Rakan.Domain.Common;

namespace Rakan.Domain.Entities;

/// <summary>
/// A CMS page composed of an ordered list of blocks. Admin-created, served at
/// /p/{slug} on the public site. Distinct from <see cref="PageContent"/> which
/// holds the field-form content for the original hard-coded pages.
/// </summary>
public sealed class ContentPage : Entity
{
    public string Slug { get; set; } = string.Empty;
    public string Title { get; set; } = string.Empty;

    /// <summary>"draft" or "published". Only published pages are served publicly.</summary>
    public string Status { get; set; } = "draft";

    /// <summary>Which template (if any) this page was originally created from. Free-form, used for clone/refresh later.</summary>
    public string? Template { get; set; }

    public string? SeoTitle { get; set; }
    public string? SeoDescription { get; set; }

    /// <summary>JSON array of blocks. Schema owned by the client; the server treats this as opaque text.</summary>
    public string BlocksJson { get; set; } = "[]";
}
