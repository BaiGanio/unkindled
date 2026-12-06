// ⚔️ THE BATTLES OF THE OMEN
// Your fight starts in SolarSystemDiameter.
// The other battles are already won. Read them — they are your hints.
public static class Battles
{
    // ⚔️ YOUR FIGHT
    // The diameter of the Solar System (in AU) is twice the distance
    // of the farthest celestial body from the Sun.
    public static double SolarSystemDiameter(List<Planet> planets)
    {
        double farthest = planets.Max(p => p.DistanceAU ?? 0);
        return farthest * 2;
    }

    // How many gases, in all atmospheres together?
    public static int TotalAtmosphereComponents(List<Planet> planets) =>
        planets.Sum(p => string.IsNullOrWhiteSpace(p.Atmosphere) ? 0 : p.Atmosphere.Split(',').Length);

    // The average mass, in Earths
    public static double AverageMass(List<Planet> planets) =>
        planets.Average(p => p.MassEarths ?? 0);

    // How many wear rings?
    public static int CountRings(List<Planet> planets) =>
        planets.Count(p => p.HasRings == true);
}
