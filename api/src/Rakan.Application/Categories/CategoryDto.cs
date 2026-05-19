namespace Rakan.Application.Categories;

public sealed record CategoryDto(
    Guid Id,
    string Name,
    string Slug,
    string Description,
    int SortOrder);
