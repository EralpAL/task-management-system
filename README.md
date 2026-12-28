# Forte

Forte is a personal task manager built with Angular 20, ASP.NET Core 9, and PostgreSQL. Use the overview to see recent tasks and track progress, then switch between task cards and a Kanban board to organize your work.

**Language** — The interface, validation messages, API responses, and documentation are in English. Task titles, descriptions, and category names stay in the language you enter them in.

## Features

- Create tasks with descriptions, priorities, categories, and due dates.
- Search by title or description, filter by status or priority, and sort by date.
- Drag tasks between board columns and track progress as a percentage.
- Switch between light and dark themes.

## Run locally

Install Node.js 22.12 or later in the 22.x series, npm, the .NET 9 SDK, EF Core CLI 9, and PostgreSQL. Start PostgreSQL and open two PowerShell terminals at the repository root.

### 1. Start the API

Enter a connection string for your development database when prompted. The commands below generate a temporary JWT signing key. Generating a new key invalidates earlier sessions. Store a stable key in a secret manager for production.

~~~powershell
Set-Location Backend/TaskManagement.API/ForteProject
$env:ConnectionStrings__PostgreSQL = Read-Host "PostgreSQL connection string"
$key = New-Object byte[] 48
[Security.Cryptography.RandomNumberGenerator]::Create().GetBytes($key)
$env:JwtSettings__SecretKey = [Convert]::ToBase64String($key)
dotnet ef database update
dotnet run --launch-profile http
~~~

Open [Swagger UI](http://localhost:5153/swagger) to explore the API in development. The migrations disable the legacy demo account. Create your own account in the web app.

### 2. Start the web app

Run these commands in the second terminal.

~~~powershell
Set-Location Frontend/TaskManagement.Web
npm ci
npm start
~~~

Open [Forte](http://127.0.0.1:4200) and select **Create account**. The Angular development server forwards /api requests to port 5153.

## Tests and production build

Run from the repository root with Chrome installed.

~~~powershell
dotnet test Backend/TaskManagement.API/ForteProject.sln
Set-Location Frontend/TaskManagement.Web
npm test -- --watch=false --browsers=ChromeHeadless
npm run build
~~~

The browser tests use mocked API responses. Use the [manual checklist](Frontend/TaskManagement.Web/TESTING_CHECKLIST.md) to verify registration, sign-in, and task changes against a running database.

For production, serve the Angular build from the same origin as the API. Forward /api requests to ASP.NET Core and route other application paths to index.html.
