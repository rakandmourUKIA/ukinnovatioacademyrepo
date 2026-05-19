using Rakan.Domain.Common;

namespace Rakan.Domain.Entities;

public sealed class TickerItem : Entity
{
    public string Text { get; set; } = string.Empty;
    public int SortOrder { get; set; }
}
