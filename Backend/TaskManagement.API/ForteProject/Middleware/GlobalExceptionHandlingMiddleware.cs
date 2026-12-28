using System.Net;
using System.Text.Json;
using ForteProject.Dtos;

namespace ForteProject.Middleware
{
    public class GlobalExceptionHandlingMiddleware
    {
        private readonly RequestDelegate _next;
        private readonly ILogger<GlobalExceptionHandlingMiddleware> _logger;

        public GlobalExceptionHandlingMiddleware(RequestDelegate next, ILogger<GlobalExceptionHandlingMiddleware> logger)
        {
            _next = next;
            _logger = logger;
        }

        public async Task InvokeAsync(HttpContext context)
        {
            try
            {
                await _next(context);
            }
            catch (Exception ex)
            {
                _logger.LogError(ex, "Beklenmeyen bir hata oluştu: {Message}", ex.Message);
                await HandleExceptionAsync(context, ex);
            }
        }

        private static async Task HandleExceptionAsync(HttpContext context, Exception exception)
        {
            context.Response.ContentType = "application/json";
            
            var response = new ApiResponseDto();
            
            switch (exception)
            {
                case ArgumentNullException:
                    response.Success = false;
                    response.Message = "Gerekli parametre eksik";
                    response.Errors.Add(exception.Message);
                    context.Response.StatusCode = (int)HttpStatusCode.BadRequest;
                    break;
                    
                case ArgumentException:
                    response.Success = false;
                    response.Message = "Geçersiz parametre";
                    response.Errors.Add(exception.Message);
                    context.Response.StatusCode = (int)HttpStatusCode.BadRequest;
                    break;
                    
                case UnauthorizedAccessException:
                    response.Success = false;
                    response.Message = "Yetkisiz erişim";
                    response.Errors.Add("Bu işlem için yetkiniz bulunmuyor");
                    context.Response.StatusCode = (int)HttpStatusCode.Unauthorized;
                    break;
                    
                case KeyNotFoundException:
                    response.Success = false;
                    response.Message = "Kaynak bulunamadı";
                    response.Errors.Add(exception.Message);
                    context.Response.StatusCode = (int)HttpStatusCode.NotFound;
                    break;
                    
                case InvalidOperationException:
                    response.Success = false;
                    response.Message = "Geçersiz işlem";
                    response.Errors.Add(exception.Message);
                    context.Response.StatusCode = (int)HttpStatusCode.BadRequest;
                    break;
                    
                case NotImplementedException:
                    response.Success = false;
                    response.Message = "Bu özellik henüz implemente edilmemiş";
                    response.Errors.Add("Geliştirme aşamasında");
                    context.Response.StatusCode = (int)HttpStatusCode.NotImplemented;
                    break;
                    
                case TimeoutException:
                    response.Success = false;
                    response.Message = "İşlem zaman aşımına uğradı";
                    response.Errors.Add("Lütfen daha sonra tekrar deneyin");
                    context.Response.StatusCode = (int)HttpStatusCode.RequestTimeout;
                    break;
                    
                default:
                    response.Success = false;
                    response.Message = "Sunucu hatası oluştu";
                    response.Errors.Add("Beklenmeyen bir hata oluştu, lütfen daha sonra tekrar deneyin");
                    context.Response.StatusCode = (int)HttpStatusCode.InternalServerError;
                    break;
            }

            var jsonResponse = JsonSerializer.Serialize(response, new JsonSerializerOptions
            {
                PropertyNamingPolicy = JsonNamingPolicy.CamelCase
            });

            await context.Response.WriteAsync(jsonResponse);
        }
    }
}