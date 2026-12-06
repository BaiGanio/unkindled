using Microsoft.Data.SqlClient;

public static class HelpMe
{
    // Where does the keeper live? (same idea as Challenge I [3])
    // On your machine: localhost, port 1437. Inside Docker: planetarium-mssql-server, port 1433.
    static readonly string host = Environment.GetEnvironmentVariable("DB_SERVER") ?? "localhost";
    static readonly string port = Environment.GetEnvironmentVariable("DB_PORT") ?? "1437";

    // The boss reads the NEW ledger, forged on the cursed path (☠️)
    static readonly string connectionString =
        $"Server={host},{port};Database=Planetarium;User Id=sa;Password=P@ssw0rd;TrustServerCertificate=True;";

    // The ancient astronomers measured it long ago (in AU)
    public const double TrueDiameterAU = 78.96;

    const int width = 90;

    // Returns null when the ledger cannot be read. The omen is already printed then.
    public static List<Planet>? GetPlanets()
    {
        List<Planet> planets = [];
        try
        {
            using var connection = new SqlConnection(connectionString);
            connection.Open();

            var query = "SELECT PlanetID, Name, MassEarths, RadiusKm, DistanceAU, HasRings, Atmosphere FROM Planets ORDER BY PlanetID;";
            using var cmd = new SqlCommand(query, connection);
            using var reader = cmd.ExecuteReader();

            while (reader.Read())
            {
                planets.Add(new Planet
                {
                    PlanetID = reader.GetInt32(0),
                    Name = reader.GetString(1),
                    MassEarths = reader.GetDouble(2),
                    RadiusKm = reader.GetDouble(3),
                    DistanceAU = reader.GetDouble(4),
                    HasRings = reader.GetBoolean(5),
                    Atmosphere = reader.IsDBNull(6) ? null : reader.GetString(6)
                });
            }
        }
        catch (SqlException ex) when (ex.Number == 4060)
        {
            // 4060 = "Cannot open database"
            Omen("The new ledger, 'Planetarium', does not exist.",
                 "The skies cannot be read. Walk the ☠️ cursed path first: Minimal API & DB Seed.");
            return null;
        }
        catch (SqlException ex)
        {
            Omen($"The keeper does not answer at {host},{port}.",
                 ex.Message,
                 "Is Challenge I [2] still running? Inside Docker: --network unkindled-shared-network?");
            return null;
        }
        return planets;
    }

    public static bool LedgerIsComplete(List<Planet> planets) =>
        planets.Any(p => p.Name == "Pluto");

    public static void Print(List<Planet> planets)
    {
        Console.WriteLine(new string('-', width));
        Console.WriteLine(Center("📡  PLANETARY SCAN RESULTS  📡"));
        Console.WriteLine(new string('-', width));
        Console.WriteLine(
            $"{ "ID",-4}  " +
            $"{ "Name",-10}  " +
            $"{ "Mass(E)",-8}  " +
            $"{ "Radius(km)",-12}  " +
            $"{ "Dist(AU)",-8}  " +
            $"{ "Rings",-6}  " +
            $"{ "Atmosphere",-30}"
        );
        Console.WriteLine(new string('-', width));
        foreach (var p in planets)
        {
            Console.WriteLine(
                $"{p.PlanetID,-4}  " +
                $"{p.Name,-10}  " +
                $"{p.MassEarths,-8:0.#####}  " +
                $"{p.RadiusKm,-12:0.##}  " +
                $"{p.DistanceAU,-8:0.##}  " +
                $"{(p.HasRings == true ? "Yes" : "No"),-6}  " +
                $"{p.Atmosphere,-30}"
            );
        }
        Console.WriteLine(new string('-', width));
        Console.WriteLine(Center($"Scan complete. {planets.Count} celestial bodies."));
        Console.WriteLine(new string('-', width));
    }

    // The words of the boss after the decisive battle
    public static void Judge(double diameter, List<Planet> planets)
    {
        Console.WriteLine();
        Console.WriteLine(Center($"Your blade strikes: {diameter:0.##} AU"));

        if (diameter == 0)
        {
            Console.WriteLine(Center("✖ Your blade never left its sheath. He-he ;/"));
            Console.WriteLine(Center("Write SolarSystemDiameter in Battles."));
            return;
        }
        if (!LedgerIsComplete(planets))
        {
            MissingPlanetOmen();
            return;
        }
        if (Math.Abs(diameter - TrueDiameterAU) > 0.001)
        {
            Console.WriteLine(Center("✖ The Omen laughs. The skies are wider than your blade."));
            return;
        }
        Victory();
    }

    public static void MissingPlanetOmen() =>
        Omen("A celestial body described in ancient scrolls is missing.",
             "The Solar Ledger is incomplete… the cosmos trembles.",
             "Seek the ☠️ cursed path: Minimal API & DB Seed.");

    static void Omen(params string[] lines)
    {
        Console.ForegroundColor = ConsoleColor.DarkRed;
        Console.WriteLine();
        Console.WriteLine(Center("⚠️  OMEN OF THE LOST WORLD  ⚠️"));
        foreach (var line in lines) Console.WriteLine(Center(line));
        Console.ResetColor();
    }

    static void Victory()
    {
        Console.ForegroundColor = ConsoleColor.Yellow;
        Console.WriteLine();
        Console.WriteLine(new string('*', width));
        Console.WriteLine(Center("💀  THE OMEN OF THE LOST WORLD IS BROKEN  💀"));
        Console.WriteLine(Center("Nine bodies. One ledger. The skies stop trembling."));
        Console.WriteLine(Center("VICTORY ACHIEVED, UNKINDLED. 🔥"));
        Console.WriteLine(new string('*', width));
        Console.ResetColor();
    }

    public static void PrintHeader()
    {
        Console.WriteLine(new string('=', width));
        Console.WriteLine(Center("⚔️  UNKINDLED COMMAND HUB · BOSS FIGHT  ⚔️"));
        Console.WriteLine(Center("THE SKIES ARE TREMBLING, UNKINDLED..."));
        Console.WriteLine(new string('=', width));
    }

    public static void PrintChoice(int round)
    {
        Console.WriteLine();
        Console.WriteLine(Center($"--- ROUND {round} ---"));
        Console.WriteLine(Center("Choose your battle, Unkindled"));
        Console.WriteLine();
        Console.WriteLine(Center("[0]  Scan the skies (print the ledger)"));
        Console.WriteLine(Center("[1]  ⚔️ The decisive battle: Solar System diameter"));
        Console.WriteLine(Center("[2]  Count the gases of all atmospheres"));
        Console.WriteLine(Center("[3]  Weigh the average planet"));
        Console.WriteLine(Center("[4]  Count the ringed planets"));
        Console.WriteLine(Center("[exit]  Retreat to the bonfire"));
        Console.WriteLine();
        Console.Write(Center("Your choice: "));
    }

    public static void PrintFooter()
    {
        Console.WriteLine(new string('=', width));
        Console.WriteLine(Center("🔥 FAREWELL, UNKINDLED 🔥"));
        Console.WriteLine(new string('=', width));
    }

    public static string Center(string text)
    {
        if (text.Length >= width) return text;
        int left = (width - text.Length) / 2;
        return new string(' ', left) + text;
    }
}
