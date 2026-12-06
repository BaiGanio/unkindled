HelpMe.PrintHeader();

string choice = "";
int round = 1;

while (choice != "exit")
{
    HelpMe.PrintChoice(round);

    string? line = Console.ReadLine();
    if (line == null) break;              // no more input: leave quietly
    choice = line.Trim().ToLower();

    if (choice == "exit")
    {
        Console.WriteLine();
        Console.WriteLine(HelpMe.Center("🔥 You rest at the bonfire. Farewell. 🔥"));
        break;
    }

    // Read the ledger every round: it may change while you fight
    var planets = HelpMe.GetPlanets();
    if (planets == null) break;           // the omen was already spoken

    switch (choice)
    {
        case "0":
            HelpMe.Print(planets);
            break;
        case "1":
            HelpMe.Judge(Battles.SolarSystemDiameter(planets), planets);
            break;
        case "2":
            Console.WriteLine(HelpMe.Center($"Atmosphere components: {Battles.TotalAtmosphereComponents(planets)}"));
            break;
        case "3":
            Console.WriteLine(HelpMe.Center($"Average planet mass (Earths): {Battles.AverageMass(planets):0.###}"));
            break;
        case "4":
            Console.WriteLine(HelpMe.Center($"Ringed planets: {Battles.CountRings(planets)}"));
            break;
        default:
            Console.WriteLine();
            Console.WriteLine(HelpMe.Center("✖ The abyss rejects your input... He-he ;/"));
            break;
    }

    // Every battle fought with an incomplete ledger is a lie
    if (choice is "0" or "2" or "3" or "4" && !HelpMe.LedgerIsComplete(planets))
        HelpMe.MissingPlanetOmen();

    round++;
}

HelpMe.PrintFooter();
