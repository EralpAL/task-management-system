using Microsoft.AspNetCore.Authorization;
using Microsoft.OpenApi.Models;
using Swashbuckle.AspNetCore.SwaggerGen;

namespace ForteProject.Swagger
{
    public class AuthorizeOperationFilter : IOperationFilter
    {
        public void Apply(OpenApiOperation operation, OperationFilterContext context)
        {
            var metadata = context.ApiDescription.ActionDescriptor.EndpointMetadata;
            var isAllowAnonymous = metadata.Any(m => m is AllowAnonymousAttribute);
            var hasAuthorize = metadata.Any(m => m is AuthorizeAttribute);

            // Method seviyesinde [AllowAnonymous] varsa kilit eklemeyelim
            if (isAllowAnonymous || !hasAuthorize)
            {
                operation.Security?.Clear();
                return;
            }

            // Yetki isteyen endpoint: Bearer security şemasını ekle
            operation.Security ??= new List<OpenApiSecurityRequirement>();
            var securityRequirement = new OpenApiSecurityRequirement
            {
                {
                    new OpenApiSecurityScheme
                    {
                        Reference = new OpenApiReference
                        {
                            Type = ReferenceType.SecurityScheme,
                            Id = "Bearer"
                        }
                    },
                    new List<string>()
                }
            };

            // Aynı gereksinimi tekrar eklememek için kontrol
            var exists = operation.Security.Any(req => req.Keys.Any(k => k.Reference?.Id == "Bearer"));
            if (!exists)
            {
                operation.Security.Add(securityRequirement);
            }
        }
    }
}


