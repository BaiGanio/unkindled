using Microsoft.Data.SqlClient;

// Where does the keeper live?
// On your machine: localhost, port 1437 (Challenge I [2]).
// Inside Docker:   planetarium-mssql-server, port 1433 (set with -e at docker run).
string host = Environment.GetEnvironmentVariable("DB_SERVER") ?? "localhost";
string port = Environment.GetEnvironmentVariable("DB_PORT") ?? "1437";
string connectionString =
    $"Server={host},{port};Database=Planets;User Id=sa;Password=P@ssw0rd;TrustServerCertificate=True;";

List<Planet> planets = [];

try
{
    using var connection = new SqlConnection(connectionString);
    await connection.OpenAsync();
    Console.WriteLine($"🔥 Connected to the keeper at {host},{port}");

    var query = "SELECT PlanetID, Name, MassEarths, RadiusKm, DistanceAU, HasRings, Atmosphere FROM Planet ORDER BY PlanetID;";
    using var cmd = new SqlCommand(query, connection);
    using var reader = await cmd.ExecuteReaderAsync();

    while (await reader.ReadAsync())
    {
        planets.Add(new Planet
        {
            PlanetID = reader.GetInt32(0),
            Name = reader.GetString(1),
            MassEarths = (double)reader.GetDecimal(2),
            RadiusKm = (double)reader.GetDecimal(3),
            DistanceAU = (double)reader.GetDecimal(4),
            HasRings = reader.GetBoolean(5),
            Atmosphere = reader.GetString(6)
        });
    }
}
catch (SqlException ex)
{
    Console.WriteLine($"💀 The keeper does not answer at {host},{port}: {ex.Message}");
    Console.WriteLine("   Is Challenge I [2] still running? Try: docker compose ps");
    Console.WriteLine("   Inside Docker? Did you add --network unkindled-shared-network?");
    return 1;
}

Console.WriteLine(new string('-', 90));
// Column headers
Console.WriteLine(
    $"{ "ID",-4}  " +
    $"{ "Name",-10}  " +
    $"{ "Mass(E)",-8}  " +
    $"{ "Radius(km)",-12}  " +
    $"{ "Dist(AU)",-8}  " +
    $"{ "Rings",-6}  " +
    $"{ "Atmosphere",-30}"
);
Console.WriteLine(new string('-', 90));

foreach (var p in planets)
{
    Console.WriteLine(
        $"{p.PlanetID,-4}  " +
        $"{p.Name,-10}  " +
        $"{p.MassEarths,-8:0.###}  " +
        $"{p.RadiusKm,-12:0.##}  " +
        $"{p.DistanceAU,-8:0.##}  " +
        $"{(p.HasRings == true ? "Yes" : "No"),-6}  " +
        $"{p.Atmosphere,-30}"
    );
}

Console.WriteLine(new string('-', 90));
Console.WriteLine($"Scan complete. {planets.Count} celestial bodies found.");
if (planets.Count < 9)
{
    Console.ForegroundColor = ConsoleColor.DarkGray;
    Console.WriteLine("...yet the ancient scrolls speak of nine.");
    Console.ResetColor();
}
return 0;
