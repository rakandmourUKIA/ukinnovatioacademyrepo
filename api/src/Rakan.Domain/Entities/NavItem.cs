using Rakan.Domain.Common;

namespace Rakan.Domain.Entities;

/// <summary>
/// One link in a site menu. Drives the public header nav and the footer link
/// columns, which were previously hard-coded in the Angular app. Admin-managed
/// via /admin/navigation.
/// </summary>
public sealed class NavItem : Entity
{
    /// <summary>Text shown in the menu.</summary>
    public string Label { get; set; } = string.Empty;

    /// <summary>Router path ("/about", "/p/my-page"), absolute URL, or "#" for a placeholder.</summary>
    public string Path { get; set; } = string.Empty;

    /// <summary>"header" or "footer". Anything else is normalised to "header".</summary>
    public string Location { get; set; } = "header";

    /// <summary>Footer column heading (Learn / Business / …). Ignored for header items.</summary>
    public string? Group { get; set; }

    /// <summary>Ascending order within the location. Footer columns are grouped by first appearance.</summary>
    public int SortOrder { get; set; }

    /// <summary>Hidden items stay in the admin list but are not served publicly.</summary>
    public bool IsVisible { get; set; } = true;

    public bool OpensInNewTab { get; set; }
}
