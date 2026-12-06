import { createHash } from "node:crypto";
import { readFileSync } from "node:fs";
import sql from "mssql";
import type { Planet } from "./Planet.ts";

export class HelpMe {
    // The twin of EF Core "migrations": create the database and tables if they are missing.
    // Same tables as the C# blade: Planets + SeedState.
    static async ensureSchema(config: sql.config, database: string): Promise<void> {
        const master = await new sql.ConnectionPool({ ...config, database: "master" }).connect();
        await master.request()
            .input("db", sql.NVarChar, database)
            .query("IF DB_ID(@db) IS NULL EXEC('CREATE DATABASE [' + @db + ']')");
        await master.close();

        const pool = await new sql.ConnectionPool({ ...config, database }).connect();
        await pool.request().query(`
            IF OBJECT_ID('Planets') IS NULL
                CREATE TABLE Planets (
                    Id            INT IDENTITY(1,1) PRIMARY KEY,
                    PlanetID      INT            NOT NULL,
                    Name          NVARCHAR(MAX)  NOT NULL,
                    MassEarths    FLOAT          NOT NULL,
                    RadiusKm      FLOAT          NOT NULL,
                    DistanceAU    FLOAT          NOT NULL,
                    HasRings      BIT            NOT NULL,
                    Atmosphere    NVARCHAR(MAX)  NULL,
                    DiscoveredBy  NVARCHAR(MAX)  NULL,
                    DiscoveryYear INT            NULL,
                    DGD           INT            NULL
                );
            IF OBJECT_ID('SeedState') IS NULL
                CREATE TABLE SeedState (
                    Id          INT IDENTITY(1,1) PRIMARY KEY,
                    JsonHash    NVARCHAR(MAX) NOT NULL,
                    DateCreated DATETIME2     NOT NULL
                );`);
        await pool.close();
    }

    // Seed if the database is empty OR planets.json changed (same idea as the C# blade).
    static async seedPlanets(pool: sql.ConnectionPool): Promise<void> {
        const json = readFileSync("planets.json", "utf8");

        // Compute hash of JSON (uppercase hex, like C# Convert.ToHexString)
        const hash = createHash("sha256").update(json, "utf8").digest("hex").toUpperCase();

        // Get last seed state
        const state = (await pool.request().query("SELECT TOP 1 Id, JsonHash FROM SeedState")).recordset[0];

        if (state && state.JsonHash === hash) {
            console.log("🪐 The ledger is unchanged. No seeding needed.");
            return;
        }

        const planets: Planet[] = JSON.parse(json);

        // Clear table and reseed — all or nothing, inside one transaction
        const tx = new sql.Transaction(pool);
        await tx.begin();
        try {
            await new sql.Request(tx).query("DELETE FROM Planets");
            for (const p of planets) {
                await new sql.Request(tx)
                    .input("PlanetID", sql.Int, p.PlanetID)
                    .input("Name", sql.NVarChar, p.Name)
                    .input("MassEarths", sql.Float, p.MassEarths)
                    .input("RadiusKm", sql.Float, p.RadiusKm)
                    .input("DistanceAU", sql.Float, p.DistanceAU)
                    .input("HasRings", sql.Bit, p.HasRings)
                    .input("Atmosphere", sql.NVarChar, p.Atmosphere)
                    .input("DiscoveredBy", sql.NVarChar, p.DiscoveredBy)
                    .input("DiscoveryYear", sql.Int, p.DiscoveryYear)
                    .query(`INSERT INTO Planets (PlanetID, Name, MassEarths, RadiusKm, DistanceAU, HasRings, Atmosphere, DiscoveredBy, DiscoveryYear)
                            VALUES (@PlanetID, @Name, @MassEarths, @RadiusKm, @DistanceAU, @HasRings, @Atmosphere, @DiscoveredBy, @DiscoveryYear)`);
            }

            // Update seed state
            const seed = new sql.Request(tx).input("hash", sql.NVarChar, hash);
            await seed.query(state
                ? "UPDATE SeedState SET JsonHash = @hash, DateCreated = SYSDATETIME()"
                : "INSERT INTO SeedState (JsonHash, DateCreated) VALUES (@hash, SYSDATETIME())");

            await tx.commit();
        } catch (err) {
            await tx.rollback();
            throw err;
        }
        console.log(`🪐 The ledger was rewritten: ${planets.length} celestial bodies seeded.`);
    }
}
