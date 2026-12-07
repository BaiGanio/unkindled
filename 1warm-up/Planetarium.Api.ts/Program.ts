import express from "express";
import sql from "mssql";
import { HelpMe } from "./HelpMe.ts";

// Where does the keeper live? (same idea as Challenge I [3])
// On your machine: localhost, port 1437. Inside Docker: planetarium-mssql-server, port 1433.
const config: sql.config = {
    server: process.env.DB_SERVER ?? "localhost",
    port: Number(process.env.DB_PORT ?? "1437"),
    user: "sa",
    password: "P@ssw0rd",
    options: { trustServerCertificate: true },
};
const database = "Planetarium";

// 1. Create the database & tables if missing (our "migrations")
await HelpMe.ensureSchema(config, database);
const pool = await new sql.ConnectionPool({ ...config, database }).connect();

// 2. Seed JSON if database empty OR JSON changed
await HelpMe.seedPlanets(pool);

// Minimal API endpoint
const app = express();
app.get("/planets", async (_req, res) => {
    // Same JSON shape as the C# blade (camelCase)
    const result = await pool.request().query(`
        SELECT Id AS id, PlanetID AS planetID, Name AS name, MassEarths AS massEarths,
               RadiusKm AS radiusKm, DistanceAU AS distanceAU, HasRings AS hasRings,
               Atmosphere AS atmosphere, DiscoveredBy AS discoveredBy,
               DiscoveryYear AS discoveryYear, DGD AS dgd
        FROM Planets ORDER BY PlanetID`);
    res.json(result.recordset);
});

// On your machine: 5121 (8080 is often taken). In the vessel the Dockerfile sets PORT=8080.
const port = Number(process.env.PORT ?? "5121");
app.listen(port, () => console.log(`🔥 The Planetarium listens on http://localhost:${port}/planets`));
