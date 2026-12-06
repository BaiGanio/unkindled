export interface Planet {
    PlanetID: number;
    Name: string;
    MassEarths: number;
    RadiusKm: number;
    DistanceAU: number;
    HasRings: boolean;
    Atmosphere: string | null;
    DiscoveredBy: string | null;
    DiscoveryYear: number | null;
}
