using ForteProject.Dtos;

namespace ForteProject.Services
{
    public interface IUserService
    {
        // Authentication
        Task<ApiResponseDto<AuthResponseDto>> LoginAsync(LoginDto loginDto);
        Task<ApiResponseDto<AuthResponseDto>> RegisterAsync(CreateUserDto createUserDto);
        Task<ApiResponseDto> LogoutAsync(Guid userId);

        // User Management
        Task<ApiResponseDto<UserDto>> GetUserByIdAsync(Guid userId);
        Task<ApiResponseDto<UserDto>> GetUserByUsernameAsync(string username);
        Task<ApiResponseDto<UserDto>> GetUserByEmailAsync(string email);
        Task<ApiResponseDto<UserDto>> UpdateUserAsync(Guid userId, UpdateUserDto updateUserDto);
        Task<ApiResponseDto> ChangePasswordAsync(Guid userId, ChangePasswordDto changePasswordDto);
        Task<ApiResponseDto> DeleteUserAsync(Guid userId);

        // User Profile
        Task<ApiResponseDto<UserDto>> GetCurrentUserAsync(Guid userId);
        Task<ApiResponseDto> DeactivateUserAsync(Guid userId);
        Task<ApiResponseDto> ActivateUserAsync(Guid userId);

        // Validation
        Task<bool> IsUsernameAvailableAsync(string username, Guid? excludeUserId = null);
        Task<bool> IsEmailAvailableAsync(string email, Guid? excludeUserId = null);
        Task<bool> ValidatePasswordAsync(Guid userId, string password);

        // User Statistics
        Task<ApiResponseDto<object>> GetUserStatisticsAsync(Guid userId);
    }
} 