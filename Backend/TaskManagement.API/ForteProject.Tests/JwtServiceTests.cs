using ForteProject.Services;
using ForteProject.Models;
using Microsoft.Extensions.Configuration;
using FluentAssertions;
using Xunit;

namespace ForteProject.Tests;

public class JwtServiceTests
{
    private static IJwtService CreateJwt()
    {
        var dict = new Dictionary<string, string?>
        {
            ["JwtSettings:SecretKey"] = Convert.ToBase64String(System.Security.Cryptography.RandomNumberGenerator.GetBytes(48)),
            ["JwtSettings:Issuer"] = "ForteProject.API",
            ["JwtSettings:Audience"] = "ForteProject.Client",
            ["JwtSettings:ExpirationMinutes"] = "2"
        };
        var cfg = new ConfigurationBuilder().AddInMemoryCollection(dict!).Build();
        return new JwtService(cfg);
    }

    [Fact]
    public void Generate_And_Validate_Token_ShouldWork()
    {
        var jwt = CreateJwt();
        var user = new User { Id = Guid.NewGuid(), Username = "demo", Email = "d@e.com", FirstName = "d", LastName = "e", IsActive = true };
        var (token, exp) = jwt.GenerateToken(user);
        token.Should().NotBeNullOrWhiteSpace();
        jwt.ValidateToken(token).Should().BeTrue();
        jwt.GetUserIdFromToken(token).Should().Be(user.Id);
        exp.Should().BeAfter(DateTime.UtcNow);
    }

    [Fact]
    public void RejectsTokenSignedByAnotherKey()
    {
        var user = new User { Id = Guid.NewGuid(), Username = "demo", Email = "test@example.org", FirstName = "A", LastName = "B" };
        var (token, _) = CreateJwt().GenerateToken(user);
        CreateJwt().GetUserIdFromToken(token).Should().BeNull();
    }

    [Fact]
    public void EditingTitlePreservesProgressAndStatus()
    {
        var task = new TaskItem { Progress = 65, Status = ForteProject.Enums.Status.InProgress };
        Mapping.MappingProfile.Apply(new Dtos.UpdateTaskItemDto { Title = "Yeni başlık" }, task);
        var dto = Mapping.MappingProfile.ToTaskItemDto(task);
        dto.Title.Should().Be("Yeni başlık");
        dto.Progress.Should().Be(65);
        dto.Status.Should().Be(ForteProject.Enums.Status.InProgress);
    }
}
