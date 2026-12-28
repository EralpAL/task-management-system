using ForteProject.Mapping;
using BCrypt.Net;
using ForteProject.Data;
using ForteProject.Dtos;
using ForteProject.Models;
using Microsoft.EntityFrameworkCore;

namespace ForteProject.Services
{
    public class UserService : IUserService
    {
        private readonly ApplicationDbContext _context;
        private readonly IJwtService _jwtService;

        public UserService(ApplicationDbContext context, IJwtService jwtService)
        {
            _context = context;
            _jwtService = jwtService;
        }

        public async Task<ApiResponseDto<AuthResponseDto>> LoginAsync(LoginDto loginDto)
        {
            try
            {
                // Find the user by username or email
                var user = await _context.Users
                    .FirstOrDefaultAsync(u => u.Username == loginDto.UsernameOrEmail || u.Email == loginDto.UsernameOrEmail);

                if (user == null)
                {
                    return ApiResponseDto<AuthResponseDto>.ErrorResult("Incorrect username, email or password");
                }

                // Verify the password
                if (!BCrypt.Net.BCrypt.Verify(loginDto.Password, user.PasswordHash))
                {
                    return ApiResponseDto<AuthResponseDto>.ErrorResult("Incorrect username, email or password");
                }

                // Check account status
                if (!user.IsActive)
                {
                    return ApiResponseDto<AuthResponseDto>.ErrorResult("Your account is inactive");
                }

                // Issue a JWT
                var token = _jwtService.GenerateToken(user);
                var userDto = MappingProfile.ToUserDto(user);

                var authResponse = new AuthResponseDto
                {
                    Token = token.Token,
                    ExpiresAt = token.ExpiresAt,
                    User = userDto
                };

                return ApiResponseDto<AuthResponseDto>.SuccessResult(authResponse, "Signed in successfully");
            }
            catch (Exception ex)
            {
                Serilog.Log.Error(ex, "Service operation failed");
                return ApiResponseDto<AuthResponseDto>.ErrorResult("Could not sign in");
            }
        }

        public async Task<ApiResponseDto<AuthResponseDto>> RegisterAsync(CreateUserDto createUserDto)
        {
            try
            {
                // Check username and email availability
                if (!await IsUsernameAvailableAsync(createUserDto.Username))
                {
                    return ApiResponseDto<AuthResponseDto>.ErrorResult("This username is already taken");
                }

                if (!await IsEmailAvailableAsync(createUserDto.Email))
                {
                    return ApiResponseDto<AuthResponseDto>.ErrorResult("This email address is already in use");
                }

                // Create the user
                var user = MappingProfile.ToUser(createUserDto);
                user.Id = Guid.NewGuid();
                user.PasswordHash = BCrypt.Net.BCrypt.HashPassword(createUserDto.Password);
                user.CreatedAt = DateTime.UtcNow;
                user.UpdatedAt = DateTime.UtcNow;

                _context.Users.Add(user);
                await _context.SaveChangesAsync();

                // Issue a JWT
                var token = _jwtService.GenerateToken(user);
                var userDto = MappingProfile.ToUserDto(user);

                var authResponse = new AuthResponseDto
                {
                    Token = token.Token,
                    ExpiresAt = token.ExpiresAt,
                    User = userDto
                };

                return ApiResponseDto<AuthResponseDto>.SuccessResult(authResponse, "Registration successful");
            }
            catch (Exception ex)
            {
                Serilog.Log.Error(ex, "Service operation failed");
                return ApiResponseDto<AuthResponseDto>.ErrorResult("Registration failed");
            }
        }

        public async Task<ApiResponseDto> LogoutAsync(Guid userId)
        {
            // The client discards the stateless JWT on logout
            // Client-side'da token silinecek
            return await Task.FromResult(ApiResponseDto.SuccessResult("Signed out successfully"));
        }

        public async Task<ApiResponseDto<UserDto>> GetUserByIdAsync(Guid userId)
        {
            try
            {
                var user = await _context.Users.FindAsync(userId);
                if (user == null)
                {
                    return ApiResponseDto<UserDto>.ErrorResult("User not found");
                }

                var userDto = MappingProfile.ToUserDto(user);
                return ApiResponseDto<UserDto>.SuccessResult(userDto);
            }
            catch (Exception ex)
            {
                Serilog.Log.Error(ex, "Service operation failed");
                return ApiResponseDto<UserDto>.ErrorResult("Could not load user details");
            }
        }

        public async Task<ApiResponseDto<UserDto>> GetUserByUsernameAsync(string username)
        {
            try
            {
                var user = await _context.Users.FirstOrDefaultAsync(u => u.Username == username);
                if (user == null)
                {
                    return ApiResponseDto<UserDto>.ErrorResult("User not found");
                }

                var userDto = MappingProfile.ToUserDto(user);
                return ApiResponseDto<UserDto>.SuccessResult(userDto);
            }
            catch (Exception ex)
            {
                Serilog.Log.Error(ex, "Service operation failed");
                return ApiResponseDto<UserDto>.ErrorResult("Could not load user details");
            }
        }

        public async Task<ApiResponseDto<UserDto>> GetUserByEmailAsync(string email)
        {
            try
            {
                var user = await _context.Users.FirstOrDefaultAsync(u => u.Email == email);
                if (user == null)
                {
                    return ApiResponseDto<UserDto>.ErrorResult("User not found");
                }

                var userDto = MappingProfile.ToUserDto(user);
                return ApiResponseDto<UserDto>.SuccessResult(userDto);
            }
            catch (Exception ex)
            {
                Serilog.Log.Error(ex, "Service operation failed");
                return ApiResponseDto<UserDto>.ErrorResult("Could not load user details");
            }
        }

        public async Task<ApiResponseDto<UserDto>> UpdateUserAsync(Guid userId, UpdateUserDto updateUserDto)
        {
            try
            {
                var user = await _context.Users.FindAsync(userId);
                if (user == null)
                {
                    return ApiResponseDto<UserDto>.ErrorResult("User not found");
                }

                // Check username and email availability
                if (!string.IsNullOrEmpty(updateUserDto.Username) && !await IsUsernameAvailableAsync(updateUserDto.Username, userId))
                {
                    return ApiResponseDto<UserDto>.ErrorResult("This username is already taken");
                }

                if (!string.IsNullOrEmpty(updateUserDto.Email) && !await IsEmailAvailableAsync(updateUserDto.Email, userId))
                {
                    return ApiResponseDto<UserDto>.ErrorResult("This email address is already in use");
                }

                // Apply changes
                MappingProfile.Apply(updateUserDto, user);
                user.UpdatedAt = DateTime.UtcNow;

                await _context.SaveChangesAsync();

                var userDto = MappingProfile.ToUserDto(user);
                return ApiResponseDto<UserDto>.SuccessResult(userDto, "User details updated");
            }
            catch (Exception ex)
            {
                Serilog.Log.Error(ex, "Service operation failed");
                return ApiResponseDto<UserDto>.ErrorResult("Could not update user");
            }
        }

        public async Task<ApiResponseDto> ChangePasswordAsync(Guid userId, ChangePasswordDto changePasswordDto)
        {
            try
            {
                var user = await _context.Users.FindAsync(userId);
                if (user == null)
                {
                    return ApiResponseDto.ErrorResult("User not found");
                }

                // Verify the current password
                if (!BCrypt.Net.BCrypt.Verify(changePasswordDto.CurrentPassword, user.PasswordHash))
                {
                    return ApiResponseDto.ErrorResult("Incorrect current password");
                }

                // Hash the new password
                user.PasswordHash = BCrypt.Net.BCrypt.HashPassword(changePasswordDto.NewPassword);
                user.UpdatedAt = DateTime.UtcNow;

                await _context.SaveChangesAsync();

                return ApiResponseDto.SuccessResult("Password changed");
            }
            catch (Exception ex)
            {
                Serilog.Log.Error(ex, "Service operation failed");
                return ApiResponseDto.ErrorResult("Could not change password");
            }
        }

        public async Task<ApiResponseDto> DeleteUserAsync(Guid userId)
        {
            try
            {
                var user = await _context.Users.FindAsync(userId);
                if (user == null)
                {
                    return ApiResponseDto.ErrorResult("User not found");
                }

                _context.Users.Remove(user);
                await _context.SaveChangesAsync();

                return ApiResponseDto.SuccessResult("User deleted");
            }
            catch (Exception ex)
            {
                Serilog.Log.Error(ex, "Service operation failed");
                return ApiResponseDto.ErrorResult("Could not delete user");
            }
        }

        public async Task<ApiResponseDto<UserDto>> GetCurrentUserAsync(Guid userId)
        {
            return await GetUserByIdAsync(userId);
        }

        public async Task<ApiResponseDto> DeactivateUserAsync(Guid userId)
        {
            try
            {
                var user = await _context.Users.FindAsync(userId);
                if (user == null)
                {
                    return ApiResponseDto.ErrorResult("User not found");
                }

                user.IsActive = false;
                user.UpdatedAt = DateTime.UtcNow;

                await _context.SaveChangesAsync();

                return ApiResponseDto.SuccessResult("User deactivated");
            }
            catch (Exception ex)
            {
                Serilog.Log.Error(ex, "Service operation failed");
                return ApiResponseDto.ErrorResult("Could not deactivate user");
            }
        }

        public async Task<ApiResponseDto> ActivateUserAsync(Guid userId)
        {
            try
            {
                var user = await _context.Users.FindAsync(userId);
                if (user == null)
                {
                    return ApiResponseDto.ErrorResult("User not found");
                }

                user.IsActive = true;
                user.UpdatedAt = DateTime.UtcNow;

                await _context.SaveChangesAsync();

                return ApiResponseDto.SuccessResult("User activated");
            }
            catch (Exception ex)
            {
                Serilog.Log.Error(ex, "Service operation failed");
                return ApiResponseDto.ErrorResult("Could not activate user");
            }
        }

        public async Task<bool> IsUsernameAvailableAsync(string username, Guid? excludeUserId = null)
        {
            var query = _context.Users.Where(u => u.Username == username);
            
            if (excludeUserId.HasValue)
            {
                query = query.Where(u => u.Id != excludeUserId.Value);
            }

            return !await query.AnyAsync();
        }

        public async Task<bool> IsEmailAvailableAsync(string email, Guid? excludeUserId = null)
        {
            var query = _context.Users.Where(u => u.Email == email);
            
            if (excludeUserId.HasValue)
            {
                query = query.Where(u => u.Id != excludeUserId.Value);
            }

            return !await query.AnyAsync();
        }

        public async Task<bool> ValidatePasswordAsync(Guid userId, string password)
        {
            var user = await _context.Users.FindAsync(userId);
            if (user == null) return false;

            return BCrypt.Net.BCrypt.Verify(password, user.PasswordHash);
        }

        public async Task<ApiResponseDto<object>> GetUserStatisticsAsync(Guid userId)
        {
            try
            {
                var taskStats = await _context.TaskItems
                    .Where(t => t.UserId == userId)
                    .GroupBy(t => t.Status)
                    .Select(g => new { Status = g.Key, Count = g.Count() })
                    .ToListAsync();

                var categoryCount = await _context.Categories.CountAsync(c => c.UserId == userId);
                var totalTasks = await _context.TaskItems.CountAsync(t => t.UserId == userId);

                var stats = new
                {
                    TotalTasks = totalTasks,
                    TotalCategories = categoryCount,
                    TasksByStatus = taskStats,
                    JoinDate = (await _context.Users.FindAsync(userId))?.CreatedAt
                };

                return ApiResponseDto<object>.SuccessResult(stats);
            }
            catch (Exception ex)
            {
                Serilog.Log.Error(ex, "Service operation failed");
                return ApiResponseDto<object>.ErrorResult("Could not load statistics");
            }
        }
    }
}
