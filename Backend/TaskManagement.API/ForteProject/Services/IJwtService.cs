using ForteProject.Models;

namespace ForteProject.Services
{
    public interface IJwtService
    {
        (string Token, DateTime ExpiresAt) GenerateToken(User user);
        bool ValidateToken(string token);
        Guid? GetUserIdFromToken(string token);
        string? GetClaimFromToken(string token, string claimType);
    }
} 