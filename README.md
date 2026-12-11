# Decode Studio — Portfolio Web Application

An ASP.NET Core MVC (.NET 10) portfolio and studio management web application styled with Tailwind CSS 4 and backed by SQL Server via Entity Framework Core and stored procedures.

## Prerequisites

- [.NET 10 SDK](https://dotnet.microsoft.com/download)
- [Node.js and npm](https://nodejs.org/)
- SQL Server (LocalDB, SQL Server Express, Developer Edition, or Docker SQL Server)

## Database Setup

1. Create the database and tables by running `scripts/database/schema.sql` in SQL Server Management Studio (SSMS) or `sqlcmd`. This creates the `portfolio_school` database and its six tables (`Users`, `SiteContent`, `Projects`, `Services`, `TeamMembers`, and `SocialLinks`).
2. Install the application stored procedures against `portfolio_school`:
   - `scripts/database/install-school-procedures.sql`
   - `scripts/database/install-school-analytics.sql`
3. Configure the SQL Server connection string from the `MyPortfolio` directory using .NET User Secrets:

```powershell
cd MyPortfolio
dotnet user-secrets set "ConnectionStrings:Portfolio" "Server=127.0.0.1,1433;Database=portfolio_school;User Id=sa;Password=YOUR_PASSWORD;Encrypt=True;TrustServerCertificate=True;"
```

*(Alternatively, set the `ConnectionStrings__Portfolio` environment variable.)*

## How to Start the App

From the repository root:

```powershell
cd MyPortfolio
npm install
dotnet restore
dotnet tool restore
dotnet run
```

Open the URL printed in the terminal (default HTTP profile: `http://localhost:5038`, HTTPS profile: `https://localhost:7061`). Press `Ctrl+C` to stop the server.

### Building Styles

`dotnet build` and `dotnet run` automatically compile Tailwind CSS (`Styles/input.css` -> `wwwroot/css/site.css`). During development, you can also run:

```powershell
npm run css:build
npm run css:watch
```

## Optional: Seed Sample Data & Admin Account

From the repository root (after configuring the connection string):

- **Populate sample portfolio content** (projects, services, team members, studio info):
  ```powershell
  ./scripts/Seed-SampleData.ps1
  ```
- **Promote a registered account to Admin**:
  1. Register a new account through the app at `/Account/Register`.
  2. Run:
     ```powershell
     ./scripts/Promote-Admin.ps1 -Email "your-account@example.com"
     ```
  3. Sign out and sign back in to access the Admin portal (`/Admin`).

## Key Features

- **Authentication & Access Control**: Cookie-based login, registration, logout, profile management, and role-based authorization (`Admin` and `User`). Unauthenticated visitors are redirected to `/Account/Login`.
- **Portfolio Showcase**: Dynamic studio landing page displaying hero content, projects gallery, service offerings, team members, and contact/social links.
- **Admin Management Portal**: Analytics dashboard and full CRUD management for Studio content, Projects, Service Offerings, Team Members, Social Links, and User Accounts.

## Project Structure

- `MyPortfolio/Controllers/` — MVC controllers for public, account, profile, and admin routes
- `MyPortfolio/Data/` — EF Core `ApplicationDbContext` and database configuration
- `MyPortfolio/Models/` — Entities and view models
- `MyPortfolio/Services/` — Application and business logic services
- `MyPortfolio/Views/` — Razor views and shared layouts
- `MyPortfolio/Styles/` — Tailwind CSS source stylesheets
- `MyPortfolio/wwwroot/` — Static assets, compiled CSS, client scripts, and uploaded images
- `scripts/database/` — SQL schema and stored procedure installation scripts
