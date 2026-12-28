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
                // Kullanıcıyı username veya email ile bul
                var user = await _context.Users
                    .FirstOrDefaultAsync(u => u.Username == loginDto.UsernameOrEmail || u.Email == loginDto.UsernameOrEmail);

                if (user == null)
                {
                    return ApiResponseDto<AuthResponseDto>.ErrorResult("Kullanıcı adı/e-posta veya şifre hatalı");
                }

                // Şifre kontrolü
                if (!BCrypt.Net.BCrypt.Verify(loginDto.Password, user.PasswordHash))
                {
                    return ApiResponseDto<AuthResponseDto>.ErrorResult("Kullanıcı adı/e-posta veya şifre hatalı");
                }

                // Aktif kullanıcı kontrolü
                if (!user.IsActive)
                {
                    return ApiResponseDto<AuthResponseDto>.ErrorResult("Hesabınız deaktif durumda");
                }

                // JWT token oluştur
                var token = _jwtService.GenerateToken(user);
                var userDto = MappingProfile.ToUserDto(user);

                var authResponse = new AuthResponseDto
                {
                    Token = token.Token,
                    ExpiresAt = token.ExpiresAt,
                    User = userDto
                };

                return ApiResponseDto<AuthResponseDto>.SuccessResult(authResponse, "Giriş başarılı");
            }
            catch (Exception ex)
            {
                Serilog.Log.Error(ex, "Service operation failed");
                return ApiResponseDto<AuthResponseDto>.ErrorResult("Giriş işlemi sırasında bir hata oluştu");
            }
        }

        public async Task<ApiResponseDto<AuthResponseDto>> RegisterAsync(CreateUserDto createUserDto)
        {
            try
            {
                // Username ve email kontrolü
                if (!await IsUsernameAvailableAsync(createUserDto.Username))
                {
                    return ApiResponseDto<AuthResponseDto>.ErrorResult("Bu kullanıcı adı zaten kullanılıyor");
                }

                if (!await IsEmailAvailableAsync(createUserDto.Email))
                {
                    return ApiResponseDto<AuthResponseDto>.ErrorResult("Bu e-posta adresi zaten kullanılıyor");
                }

                // Kullanıcı oluştur
                var user = MappingProfile.ToUser(createUserDto);
                user.Id = Guid.NewGuid();
                user.PasswordHash = BCrypt.Net.BCrypt.HashPassword(createUserDto.Password);
                user.CreatedAt = DateTime.UtcNow;
                user.UpdatedAt = DateTime.UtcNow;

                _context.Users.Add(user);
                await _context.SaveChangesAsync();

                // JWT token oluştur
                var token = _jwtService.GenerateToken(user);
                var userDto = MappingProfile.ToUserDto(user);

                var authResponse = new AuthResponseDto
                {
                    Token = token.Token,
                    ExpiresAt = token.ExpiresAt,
                    User = userDto
                };

                return ApiResponseDto<AuthResponseDto>.SuccessResult(authResponse, "Kayıt başarılı");
            }
            catch (Exception ex)
            {
                Serilog.Log.Error(ex, "Service operation failed");
                return ApiResponseDto<AuthResponseDto>.ErrorResult("Kayıt işlemi sırasında bir hata oluştu");
            }
        }

        public async Task<ApiResponseDto> LogoutAsync(Guid userId)
        {
            // JWT stateless olduğu için server-side logout işlemi yok
            // Client-side'da token silinecek
            return await Task.FromResult(ApiResponseDto.SuccessResult("Çıkış başarılı"));
        }

        public async Task<ApiResponseDto<UserDto>> GetUserByIdAsync(Guid userId)
        {
            try
            {
                var user = await _context.Users.FindAsync(userId);
                if (user == null)
                {
                    return ApiResponseDto<UserDto>.ErrorResult("Kullanıcı bulunamadı");
                }

                var userDto = MappingProfile.ToUserDto(user);
                return ApiResponseDto<UserDto>.SuccessResult(userDto);
            }
            catch (Exception ex)
            {
                Serilog.Log.Error(ex, "Service operation failed");
                return ApiResponseDto<UserDto>.ErrorResult("Kullanıcı bilgileri alınırken hata oluştu");
            }
        }

        public async Task<ApiResponseDto<UserDto>> GetUserByUsernameAsync(string username)
        {
            try
            {
                var user = await _context.Users.FirstOrDefaultAsync(u => u.Username == username);
                if (user == null)
                {
                    return ApiResponseDto<UserDto>.ErrorResult("Kullanıcı bulunamadı");
                }

                var userDto = MappingProfile.ToUserDto(user);
                return ApiResponseDto<UserDto>.SuccessResult(userDto);
            }
            catch (Exception ex)
            {
                Serilog.Log.Error(ex, "Service operation failed");
                return ApiResponseDto<UserDto>.ErrorResult("Kullanıcı bilgileri alınırken hata oluştu");
            }
        }

        public async Task<ApiResponseDto<UserDto>> GetUserByEmailAsync(string email)
        {
            try
            {
                var user = await _context.Users.FirstOrDefaultAsync(u => u.Email == email);
                if (user == null)
                {
                    return ApiResponseDto<UserDto>.ErrorResult("Kullanıcı bulunamadı");
                }

                var userDto = MappingProfile.ToUserDto(user);
                return ApiResponseDto<UserDto>.SuccessResult(userDto);
            }
            catch (Exception ex)
            {
                Serilog.Log.Error(ex, "Service operation failed");
                return ApiResponseDto<UserDto>.ErrorResult("Kullanıcı bilgileri alınırken hata oluştu");
            }
        }

        public async Task<ApiResponseDto<UserDto>> UpdateUserAsync(Guid userId, UpdateUserDto updateUserDto)
        {
            try
            {
                var user = await _context.Users.FindAsync(userId);
                if (user == null)
                {
                    return ApiResponseDto<UserDto>.ErrorResult("Kullanıcı bulunamadı");
                }

                // Username ve email kontrolü
                if (!string.IsNullOrEmpty(updateUserDto.Username) && !await IsUsernameAvailableAsync(updateUserDto.Username, userId))
                {
                    return ApiResponseDto<UserDto>.ErrorResult("Bu kullanıcı adı zaten kullanılıyor");
                }

                if (!string.IsNullOrEmpty(updateUserDto.Email) && !await IsEmailAvailableAsync(updateUserDto.Email, userId))
                {
                    return ApiResponseDto<UserDto>.ErrorResult("Bu e-posta adresi zaten kullanılıyor");
                }

                // Güncelleme
                MappingProfile.Apply(updateUserDto, user);
                user.UpdatedAt = DateTime.UtcNow;

                await _context.SaveChangesAsync();

                var userDto = MappingProfile.ToUserDto(user);
                return ApiResponseDto<UserDto>.SuccessResult(userDto, "Kullanıcı bilgileri güncellendi");
            }
            catch (Exception ex)
            {
                Serilog.Log.Error(ex, "Service operation failed");
                return ApiResponseDto<UserDto>.ErrorResult("Kullanıcı güncellenirken hata oluştu");
            }
        }

        public async Task<ApiResponseDto> ChangePasswordAsync(Guid userId, ChangePasswordDto changePasswordDto)
        {
            try
            {
                var user = await _context.Users.FindAsync(userId);
                if (user == null)
                {
                    return ApiResponseDto.ErrorResult("Kullanıcı bulunamadı");
                }

                // Mevcut şifre kontrolü
                if (!BCrypt.Net.BCrypt.Verify(changePasswordDto.CurrentPassword, user.PasswordHash))
                {
                    return ApiResponseDto.ErrorResult("Mevcut şifre hatalı");
                }

                // Yeni şifre hash'le
                user.PasswordHash = BCrypt.Net.BCrypt.HashPassword(changePasswordDto.NewPassword);
                user.UpdatedAt = DateTime.UtcNow;

                await _context.SaveChangesAsync();

                return ApiResponseDto.SuccessResult("Şifre başarıyla değiştirildi");
            }
            catch (Exception ex)
            {
                Serilog.Log.Error(ex, "Service operation failed");
                return ApiResponseDto.ErrorResult("Şifre değiştirilirken hata oluştu");
            }
        }

        public async Task<ApiResponseDto> DeleteUserAsync(Guid userId)
        {
            try
            {
                var user = await _context.Users.FindAsync(userId);
                if (user == null)
                {
                    return ApiResponseDto.ErrorResult("Kullanıcı bulunamadı");
                }

                _context.Users.Remove(user);
                await _context.SaveChangesAsync();

                return ApiResponseDto.SuccessResult("Kullanıcı silindi");
            }
            catch (Exception ex)
            {
                Serilog.Log.Error(ex, "Service operation failed");
                return ApiResponseDto.ErrorResult("Kullanıcı silinirken hata oluştu");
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
                    return ApiResponseDto.ErrorResult("Kullanıcı bulunamadı");
                }

                user.IsActive = false;
                user.UpdatedAt = DateTime.UtcNow;

                await _context.SaveChangesAsync();

                return ApiResponseDto.SuccessResult("Kullanıcı deaktif edildi");
            }
            catch (Exception ex)
            {
                Serilog.Log.Error(ex, "Service operation failed");
                return ApiResponseDto.ErrorResult("Kullanıcı deaktif edilirken hata oluştu");
            }
        }

        public async Task<ApiResponseDto> ActivateUserAsync(Guid userId)
        {
            try
            {
                var user = await _context.Users.FindAsync(userId);
                if (user == null)
                {
                    return ApiResponseDto.ErrorResult("Kullanıcı bulunamadı");
                }

                user.IsActive = true;
                user.UpdatedAt = DateTime.UtcNow;

                await _context.SaveChangesAsync();

                return ApiResponseDto.SuccessResult("Kullanıcı aktif edildi");
            }
            catch (Exception ex)
            {
                Serilog.Log.Error(ex, "Service operation failed");
                return ApiResponseDto.ErrorResult("Kullanıcı aktif edilirken hata oluştu");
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
                return ApiResponseDto<object>.ErrorResult("İstatistikler alınırken hata oluştu");
            }
        }
    }
}
