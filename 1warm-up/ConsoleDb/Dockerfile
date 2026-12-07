FROM mcr.microsoft.com/dotnet/sdk:10.0 AS build-env
WORKDIR /ConsoleDb

# Copy the project file first, so restore is cached as its own layer
COPY ConsoleDb.Docker.csproj ./
# Restore the packages (Microsoft.Data.SqlClient)
RUN dotnet restore
# Copy everything else
COPY . ./
# Build and publish a release into the out folder
RUN dotnet publish -c Release -o out --no-restore

# Build runtime image (no SDK)
FROM mcr.microsoft.com/dotnet/runtime:10.0 AS runtime
WORKDIR /ConsoleDb
COPY --from=build-env /ConsoleDb/out .
ENTRYPOINT ["dotnet", "ConsoleDb.Docker.dll"]
