using Microsoft.AspNetCore.Authorization;
using Microsoft.AspNetCore.Mvc;
using System.Security.Claims;
using ForteProject.Dtos;
using ForteProject.Services;

namespace ForteProject.Controllers
{
    [ApiController]
    [Route("api/[controller]")]
    public class AuthController : ControllerBase
    {
        private readonly IUserService _userService;

        public AuthController(IUserService userService)
        {
            _userService = userService;
        }

        /// <summary>
        /// Kullanıcı kaydı
        /// </summary>
        [HttpPost("register")]
        [AllowAnonymous]
        public async Task<ActionResult<ApiResponseDto<AuthResponseDto>>> Register([FromBody] CreateUserDto createUserDto)
        {
            if (!ModelState.IsValid)
            {
                var errors = ModelState.Values
                    .SelectMany(v => v.Errors)
                    .Select(e => e.ErrorMessage)
                    .ToList();
                
                return BadRequest(ApiResponseDto<AuthResponseDto>.ErrorResult(errors));
            }

            var result = await _userService.RegisterAsync(createUserDto);

            if (!result.Success)
            {
                return BadRequest(result);
            }

            return Ok(result);
        }

        /// <summary>
        /// Kullanıcı girişi
        /// </summary>
        [HttpPost("login")]
        [AllowAnonymous]
        public async Task<ActionResult<ApiResponseDto<AuthResponseDto>>> Login([FromBody] LoginDto loginDto)
        {
            if (!ModelState.IsValid)
            {
                var errors = ModelState.Values
                    .SelectMany(v => v.Errors)
                    .Select(e => e.ErrorMessage)
                    .ToList();
                
                return BadRequest(ApiResponseDto<AuthResponseDto>.ErrorResult(errors));
            }

            var result = await _userService.LoginAsync(loginDto);

            if (!result.Success)
            {
                return Unauthorized(result);
            }

            return Ok(result);
        }

        /// <summary>
        /// Kullanıcı çıkışı
        /// </summary>
        [HttpPost("logout")]
        [Authorize]
        public async Task<ActionResult<ApiResponseDto>> Logout()
        {
            var userId = GetCurrentUserId();
            if (!userId.HasValue)
            {
                return Unauthorized(ApiResponseDto.ErrorResult("Geçersiz token"));
            }

            var result = await _userService.LogoutAsync(userId.Value);
            return Ok(result);
        }

        /// <summary>
        /// Mevcut kullanıcı profili
        /// </summary>
        [HttpGet("profile")]
        [Authorize]
        public async Task<ActionResult<ApiResponseDto<UserDto>>> GetProfile()
        {
            var userId = GetCurrentUserId();
            if (!userId.HasValue)
            {
                return Unauthorized(ApiResponseDto<UserDto>.ErrorResult("Geçersiz token"));
            }

            var result = await _userService.GetCurrentUserAsync(userId.Value);

            if (!result.Success)
            {
                return NotFound(result);
            }

            return Ok(result);
        }

        /// <summary>
        /// Profil güncelleme
        /// </summary>
        [HttpPut("profile")]
        [Authorize]
        public async Task<ActionResult<ApiResponseDto<UserDto>>> UpdateProfile([FromBody] UpdateUserDto updateUserDto)
        {
            var userId = GetCurrentUserId();
            if (!userId.HasValue)
            {
                return Unauthorized(ApiResponseDto<UserDto>.ErrorResult("Geçersiz token"));
            }

            if (!ModelState.IsValid)
            {
                var errors = ModelState.Values
                    .SelectMany(v => v.Errors)
                    .Select(e => e.ErrorMessage)
                    .ToList();
                
                return BadRequest(ApiResponseDto<UserDto>.ErrorResult(errors));
            }

            var result = await _userService.UpdateUserAsync(userId.Value, updateUserDto);

            if (!result.Success)
            {
                return BadRequest(result);
            }

            return Ok(result);
        }

        /// <summary>
        /// Şifre değiştirme
        /// </summary>
        [HttpPost("change-password")]
        [Authorize]
        public async Task<ActionResult<ApiResponseDto>> ChangePassword([FromBody] ChangePasswordDto changePasswordDto)
        {
            var userId = GetCurrentUserId();
            if (!userId.HasValue)
            {
                return Unauthorized(ApiResponseDto.ErrorResult("Geçersiz token"));
            }

            if (!ModelState.IsValid)
            {
                var errors = ModelState.Values
                    .SelectMany(v => v.Errors)
                    .Select(e => e.ErrorMessage)
                    .ToList();
                
                return BadRequest(ApiResponseDto.ErrorResult(errors));
            }

            var result = await _userService.ChangePasswordAsync(userId.Value, changePasswordDto);

            if (!result.Success)
            {
                return BadRequest(result);
            }

            return Ok(result);
        }

        /// <summary>
        /// Kullanıcı istatistikleri
        /// </summary>
        [HttpGet("statistics")]
        [Authorize]
        public async Task<ActionResult<ApiResponseDto<object>>> GetStatistics()
        {
            var userId = GetCurrentUserId();
            if (!userId.HasValue)
            {
                return Unauthorized(ApiResponseDto<object>.ErrorResult("Geçersiz token"));
            }

            var result = await _userService.GetUserStatisticsAsync(userId.Value);

            if (!result.Success)
            {
                return BadRequest(result);
            }

            return Ok(result);
        }

        /// <summary>
        /// Kullanıcı adı müsaitlik kontrolü
        /// </summary>
        [HttpGet("check-username/{username}")]
        [AllowAnonymous]
        public async Task<ActionResult<ApiResponseDto<bool>>> CheckUsernameAvailability(string username)
        {
            var isAvailable = await _userService.IsUsernameAvailableAsync(username);
            return Ok(ApiResponseDto<bool>.SuccessResult(isAvailable, 
                isAvailable ? "Kullanıcı adı müsait" : "Kullanıcı adı zaten kullanılıyor"));
        }

        /// <summary>
        /// E-posta müsaitlik kontrolü
        /// </summary>
        [HttpGet("check-email/{email}")]
        [Authorize]
        public async Task<ActionResult<ApiResponseDto<bool>>> CheckEmailAvailability(string email)
        {
            var isAvailable = await _userService.IsEmailAvailableAsync(email);
            return Ok(ApiResponseDto<bool>.SuccessResult(isAvailable, 
                isAvailable ? "E-posta müsait" : "E-posta zaten kullanılıyor"));
        }

        /// <summary>
        /// JWT token'dan kullanıcı ID'si alma
        /// </summary>
        private Guid? GetCurrentUserId()
        {
            var userIdClaim = User.FindFirst(ClaimTypes.NameIdentifier);
            if (userIdClaim != null && Guid.TryParse(userIdClaim.Value, out var userId))
            {
                return userId;
            }
            return null;
        }
    }
} 