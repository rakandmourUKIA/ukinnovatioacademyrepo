namespace Rakan.Application.Ticker;

public sealed record TickerItemDto(Guid Id, string Text, int SortOrder);

public sealed record CreateTickerItemRequest(string Text, int SortOrder);

public sealed record UpdateTickerItemRequest(string Text, int SortOrder);
