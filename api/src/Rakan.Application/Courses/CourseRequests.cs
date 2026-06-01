namespace Rakan.Application.Courses;

public sealed record CreateCourseRequest(
    string Title,
    string Slug,
    string Summary,
    string Category,
    decimal Price,
    int DurationHours,
    bool IsFeatured,
    bool ShowPrice = true,
    string? ImageUrl = null);

public sealed record UpdateCourseRequest(
    string Title,
    string Slug,
    string Summary,
    string Category,
    decimal Price,
    int DurationHours,
    bool IsFeatured,
    bool ShowPrice = true,
    string? ImageUrl = null);
