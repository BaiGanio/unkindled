FROM mcr.microsoft.com/dotnet/sdk:10.0 AS build-env
WORKDIR /C1Boss

# Copy the project file first, so restore is cached as its own layer
COPY C1Boss.Docker.csproj ./
RUN dotnet restore
# Copy everything else
COPY . ./
# Build and publish a release into the out folder
RUN dotnet publish -c Release -o out --no-restore

# Build runtime image (no SDK)
FROM mcr.microsoft.com/dotnet/runtime:10.0 AS runtime
WORKDIR /C1Boss
COPY --from=build-env /C1Boss/out .
ENTRYPOINT ["dotnet", "C1Boss.Docker.dll"]
