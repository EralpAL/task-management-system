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
                _logger.LogError(ex, "An unexpected error occurred: {Message}", ex.Message);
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
                    response.Message = "Required parameter missing";
                    response.Errors.Add(exception.Message);
                    context.Response.StatusCode = (int)HttpStatusCode.BadRequest;
                    break;
                    
                case ArgumentException:
                    response.Success = false;
                    response.Message = "Invalid parameter";
                    response.Errors.Add(exception.Message);
                    context.Response.StatusCode = (int)HttpStatusCode.BadRequest;
                    break;
                    
                case UnauthorizedAccessException:
                    response.Success = false;
                    response.Message = "Unauthorized access";
                    response.Errors.Add("You do not have permission to do this");
                    context.Response.StatusCode = (int)HttpStatusCode.Unauthorized;
                    break;
                    
                case KeyNotFoundException:
                    response.Success = false;
                    response.Message = "Resource not found";
                    response.Errors.Add(exception.Message);
                    context.Response.StatusCode = (int)HttpStatusCode.NotFound;
                    break;
                    
                case InvalidOperationException:
                    response.Success = false;
                    response.Message = "Invalid operation";
                    response.Errors.Add(exception.Message);
                    context.Response.StatusCode = (int)HttpStatusCode.BadRequest;
                    break;
                    
                case NotImplementedException:
                    response.Success = false;
                    response.Message = "This feature is not available yet";
                    response.Errors.Add("In development");
                    context.Response.StatusCode = (int)HttpStatusCode.NotImplemented;
                    break;
                    
                case TimeoutException:
                    response.Success = false;
                    response.Message = "The operation timed out";
                    response.Errors.Add("Please try again later");
                    context.Response.StatusCode = (int)HttpStatusCode.RequestTimeout;
                    break;
                    
                default:
                    response.Success = false;
                    response.Message = "Server error";
                    response.Errors.Add("An unexpected error occurred. Please try again later.");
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
