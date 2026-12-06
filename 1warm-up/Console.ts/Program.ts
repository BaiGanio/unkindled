import { HelpMe } from "./HelpMe.ts";

console.log("-".repeat(116));

console.log(
    `${"ID".padEnd(4)}  ` +
    `${"Name".padEnd(10)}  ` +
    `${"Mass(E)".padEnd(8)}  ` +
    `${"Radius(km)".padEnd(12)}  ` +
    `${"Dist(AU)".padEnd(8)}  ` +
    `${"Rings".padEnd(6)}  ` +
    `${"Atmosphere".padEnd(30)}` +
    `${"Discovered By".padEnd(20)}  ` +
    `${"Year".padEnd(6)}`
);

console.log("-".repeat(116));

for (const p of HelpMe.readPlanets()) {
    HelpMe.textColorizer(
        `${String(p.PlanetID).padEnd(4)}  ` +
        `${(p.Name ?? "").padEnd(10)}  ` +
        `${HelpMe.num(p.MassEarths, 3).padEnd(8)}  ` +
        `${HelpMe.num(p.RadiusKm, 2).padEnd(12)}  ` +
        `${HelpMe.num(p.DistanceAU, 2).padEnd(8)}  ` +
        `${(p.HasRings ? "Yes" : "No").padEnd(6)}  ` +
        `${(p.Atmosphere ?? "").padEnd(30)}` +
        `${(p.DiscoveredBy ?? "Unknown").padEnd(20)}  ` +
        `${(p.DiscoveryYear?.toString() ?? "----").padEnd(6)}`
    );
}

console.log("-".repeat(116));
