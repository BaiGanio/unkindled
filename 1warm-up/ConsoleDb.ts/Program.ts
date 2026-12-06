import sql from "mssql";
import type { Planet } from "./Planet.ts";

// Where does the keeper live?
// On your machine: localhost, port 1437 (Challenge I [2]).
// Inside Docker:   planetarium-mssql-server, port 1433 (set with -e at docker run).
const host = process.env.DB_SERVER ?? "localhost";
const port = Number(process.env.DB_PORT ?? "1437");

const config: sql.config = {
    server: host,
    port: port,
    database: "Planets",
    user: "sa",
    password: "P@ssw0rd",
    options: { trustServerCertificate: true },
};

// Like C# "0.###": round to max N decimals, drop trailing zeros
const num = (v: number | null | undefined, d: number) => String(Number((v ?? 0).toFixed(d)));

let planets: Planet[] = [];

try {
    const pool = await sql.connect(config);
    console.log(`🔥 Connected to the keeper at ${host},${port}`);

    const query = "SELECT PlanetID, Name, MassEarths, RadiusKm, DistanceAU, HasRings, Atmosphere FROM Planet ORDER BY PlanetID;";
    const result = await pool.request().query<Planet>(query);
    planets = result.recordset;

    await pool.close();
} catch (err) {
    console.log(`💀 The keeper does not answer at ${host},${port}: ${(err as Error).message}`);
    console.log("   Is Challenge I [2] still running? Try: docker compose ps");
    console.log("   Inside Docker? Did you add --network unkindled-shared-network?");
    process.exit(1);
}

console.log("-".repeat(90));
// Column headers
console.log(
    `${"ID".padEnd(4)}  ` +
    `${"Name".padEnd(10)}  ` +
    `${"Mass(E)".padEnd(8)}  ` +
    `${"Radius(km)".padEnd(12)}  ` +
    `${"Dist(AU)".padEnd(8)}  ` +
    `${"Rings".padEnd(6)}  ` +
    `${"Atmosphere".padEnd(30)}`
);
console.log("-".repeat(90));

for (const p of planets) {
    console.log(
        `${String(p.PlanetID).padEnd(4)}  ` +
        `${(p.Name ?? "").padEnd(10)}  ` +
        `${num(p.MassEarths, 3).padEnd(8)}  ` +
        `${num(p.RadiusKm, 2).padEnd(12)}  ` +
        `${num(p.DistanceAU, 2).padEnd(8)}  ` +
        `${(p.HasRings ? "Yes" : "No").padEnd(6)}  ` +
        `${(p.Atmosphere ?? "").padEnd(30)}`
    );
}

console.log("-".repeat(90));
console.log(`Scan complete. ${planets.length} celestial bodies found.`);
if (planets.length < 9) {
    console.log("\x1b[90m...yet the ancient scrolls speak of nine.\x1b[0m");
}
