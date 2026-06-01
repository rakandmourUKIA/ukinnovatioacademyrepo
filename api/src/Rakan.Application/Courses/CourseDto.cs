namespace Rakan.Application.Courses;

public sealed record CourseDto(
    Guid Id,
    string Title,
    string Slug,
    string Tagline,
    string Summary,
    string Category,
    decimal Price,
    int DurationHours,
    bool IsFeatured,
    bool ShowPrice,
    string? ImageUrl);
