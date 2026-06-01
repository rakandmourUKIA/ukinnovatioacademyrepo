using Rakan.Domain.Common;

namespace Rakan.Domain.Entities;

public sealed class PageContent : Entity
{
    public string PageKey { get; set; } = string.Empty;
    public string ContentJson { get; set; } = "{}";
}
