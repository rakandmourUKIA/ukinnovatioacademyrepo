using Rakan.Domain.Common;

namespace Rakan.Domain.Entities;

public sealed class ContactSubmission : Entity
{
    public string Name { get; set; } = string.Empty;
    public string Email { get; set; } = string.Empty;
    public string? Company { get; set; }
    public string Message { get; set; } = string.Empty;
}
