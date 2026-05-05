FROM mcr.microsoft.com/dotnet/sdk:8.0 AS build
WORKDIR /src

COPY RakanTraining.sln ./
COPY src/Rakan.Domain/Rakan.Domain.csproj src/Rakan.Domain/
COPY src/Rakan.Application/Rakan.Application.csproj src/Rakan.Application/
COPY src/Rakan.Infrastructure/Rakan.Infrastructure.csproj src/Rakan.Infrastructure/
COPY src/Rakan.Api/Rakan.Api.csproj src/Rakan.Api/
COPY tests/Rakan.Tests/Rakan.Tests.csproj tests/Rakan.Tests/
RUN dotnet restore RakanTraining.sln

COPY . .
RUN dotnet publish src/Rakan.Api/Rakan.Api.csproj -c Release -o /app/publish --no-restore

FROM mcr.microsoft.com/dotnet/aspnet:8.0 AS runtime
WORKDIR /app
EXPOSE 8080
COPY --from=build /app/publish .
ENTRYPOINT ["sh", "-c", "ASPNETCORE_URLS=http://0.0.0.0:${PORT:-8080} dotnet Rakan.Api.dll"]
