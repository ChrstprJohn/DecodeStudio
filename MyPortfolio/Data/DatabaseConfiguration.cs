using Microsoft.Data.SqlClient;
using Microsoft.EntityFrameworkCore;

namespace MyPortfolio.Data;

public static class DatabaseConfiguration
{
    public static void AddDatabase(IServiceCollection services, IConfiguration configuration)
    {
        var connectionString = configuration.GetConnectionString("Portfolio");
        if (string.IsNullOrWhiteSpace(connectionString))
        {
            if (string.IsNullOrWhiteSpace(configuration["PublicPortfolio:StaticPath"]))
                throw new InvalidOperationException(
                    "Configure ConnectionStrings:Portfolio using User Secrets or environment variables.");

            services.AddDbContext<ApplicationDbContext>(options => options.UseSqlServer());
            return;
        }

        var database = new SqlConnectionStringBuilder(connectionString).InitialCatalog;
        if (!string.Equals(database, "portfolio", StringComparison.OrdinalIgnoreCase))
            throw new InvalidOperationException("The public branch requires the portfolio database.");

        services.AddDbContext<ApplicationDbContext>(options =>
            options.UseSqlServer(connectionString));
    }
}
