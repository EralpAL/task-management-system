using Microsoft.EntityFrameworkCore;
using Microsoft.EntityFrameworkCore.Design;
using Microsoft.Extensions.Configuration;

namespace ForteProject.Data
{
    public class ApplicationDbContextFactory : IDesignTimeDbContextFactory<ApplicationDbContext>
    {
        public ApplicationDbContext CreateDbContext(string[] args)
        {
            var config = new ConfigurationBuilder()
                .SetBasePath(Directory.GetCurrentDirectory())
                .AddJsonFile("appsettings.json")
                .AddEnvironmentVariables()
                .Build();

            var provider = config["DatabaseProvider"] ?? "PostgreSQL";
            var connectionString = config.GetConnectionString(provider);

            var optionsBuilder = new DbContextOptionsBuilder<ApplicationDbContext>();

            if (provider == "PostgreSQL")
            {
                optionsBuilder.UseNpgsql(connectionString);
            }

            return new ApplicationDbContext(optionsBuilder.Options);
        }
    }
}
