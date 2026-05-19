namespace Rakan.Application.Categories;

public sealed record CreateCategoryRequest(
    string Name,
    string Slug,
    string Description,
    int SortOrder);

public sealed record UpdateCategoryRequest(
    string Name,
    string Slug,
    string Description,
    int SortOrder);
