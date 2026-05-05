namespace Rakan.Application.Auth;

public sealed record LoginRequest(string Email, string Password);
public sealed record AuthResponse(string Token, string Email, string Role);
