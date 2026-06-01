namespace Rakan.Application.People;

public sealed record PersonDto(
    Guid Id,
    string Name,
    string Role,
    string Bio,
    string? ImageUrl,
    int SortOrder);

public sealed record CreatePersonRequest(
    string Name,
    string Role,
    string Bio,
    string? ImageUrl,
    int SortOrder = 0);

public sealed record UpdatePersonRequest(
    string Name,
    string Role,
    string Bio,
    string? ImageUrl,
    int SortOrder = 0);
