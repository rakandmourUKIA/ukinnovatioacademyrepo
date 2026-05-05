namespace Rakan.Application.Contact;

public sealed record ContactRequest(string Name, string Email, string? Company, string Message);
