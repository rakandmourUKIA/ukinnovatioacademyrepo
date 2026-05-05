using Rakan.Domain.Entities;

namespace Rakan.Application.Abstractions;

public interface IJwtTokenService
{
    string CreateToken(User user);
}
