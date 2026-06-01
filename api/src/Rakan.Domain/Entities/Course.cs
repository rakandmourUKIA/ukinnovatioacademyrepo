using Rakan.Domain.Common;

namespace Rakan.Domain.Entities;

public sealed class Course : Entity
{
    public string Title { get; set; } = string.Empty;
    public string Slug { get; set; } = string.Empty;
    public string Tagline { get; set; } = string.Empty;
    public string Summary { get; set; } = string.Empty;
    public string Category { get; set; } = string.Empty;
    public decimal Price { get; set; }
    public int DurationHours { get; set; }
    public bool IsFeatured { get; set; }
    public bool ShowPrice { get; set; } = true;
    public string? ImageUrl { get; set; }
}
