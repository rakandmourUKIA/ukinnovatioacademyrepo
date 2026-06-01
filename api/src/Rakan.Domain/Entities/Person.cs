using Rakan.Domain.Common;

namespace Rakan.Domain.Entities;

public sealed class Person : Entity
{
    public string Name { get; set; } = string.Empty;
    public string Role { get; set; } = string.Empty;
    public string Bio { get; set; } = string.Empty;
    public string? ImageUrl { get; set; }
    public int SortOrder { get; set; }
}
