# THIS IS PURE STANDALONE SQL SERVER

# Use official SQL Server image
FROM mcr.microsoft.com/mssql/server:2022-latest

# Set required environment variables
ENV ACCEPT_EULA=Y
ENV MSSQL_SA_PASSWORD=P@ssw0rd

# SQL Server listens on 1433 inside the container.
# The host port is picked at "docker run -p <host>:1433".
EXPOSE 1433

# Default command to run SQL Server
CMD ["/opt/mssql/bin/sqlservr"]
