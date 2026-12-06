import sql from "mssql";
import type { Planet } from "./Planet.ts";

// Where does the keeper live? (same idea as Challenge I [3])
// On your machine: localhost, port 1437. Inside Docker: planetarium-mssql-server, port 1433.
const host = process.env.DB_SERVER ?? "localhost";
const port = Number(process.env.DB_PORT ?? "1437");

// The boss reads the NEW ledger, forged on the cursed path (☠️)
const config: sql.config = {
    server: host,
    port: port,
    database: "Planetarium",
    user: "sa",
    password: "P@ssw0rd",
    options: { trustServerCertificate: true },
};

const width = 90;
const RED = "\x1b[31m", YELLOW = "\x1b[33m", RESET = "\x1b[0m";

// Like C# "0.###": round to max N decimals, drop trailing zeros
const num = (v: number | null | undefined, d: number) => String(Number((v ?? 0).toFixed(d)));

export class HelpMe {
    // The ancient astronomers measured it long ago (in AU)
    static readonly TrueDiameterAU = 78.96;

    // Returns null when the ledger cannot be read. The omen is already printed then.
    static async getPlanets(): Promise<Planet[] | null> {
        let pool: sql.ConnectionPool | undefined;
        try {
            pool = await new sql.ConnectionPool(config).connect();
            const result = await pool.request().query<Planet>(
                "SELECT PlanetID, Name, MassEarths, RadiusKm, DistanceAU, HasRings, Atmosphere FROM Planets ORDER BY PlanetID;");
            return result.recordset;
        } catch (err) {
            const e = err as { message: string };
            // The driver says only "Login failed" when the database is missing.
            // So ask the keeper itself (database "master") if the new ledger exists.
            if (await HelpMe.keeperAwakeButLedgerMissing()) {
                HelpMe.omen("The new ledger, 'Planetarium', does not exist.",
                    "The skies cannot be read. Walk the ☠️ cursed path first: Minimal API & DB Seed.");
            } else {
                HelpMe.omen(`The keeper does not answer at ${host},${port}.`,
                    e.message,
                    "Is Challenge I [2] still running? Inside Docker: --network unkindled-shared-network?");
            }
            return null;
        } finally {
            await pool?.close();
        }
    }

    static async keeperAwakeButLedgerMissing(): Promise<boolean> {
        try {
            const master = await new sql.ConnectionPool({ ...config, database: "master" }).connect();
            const result = await master.request().query("SELECT DB_ID('Planetarium') AS id");
            await master.close();
            return result.recordset[0].id === null;
        } catch {
            return false;   // the keeper itself does not answer
        }
    }

    static ledgerIsComplete(planets: Planet[]): boolean {
        return planets.some(p => p.Name === "Pluto");
    }

    static print(planets: Planet[]): void {
        console.log("-".repeat(width));
        console.log(HelpMe.center("📡  PLANETARY SCAN RESULTS  📡"));
        console.log("-".repeat(width));
        console.log(
            `${"ID".padEnd(4)}  ` +
            `${"Name".padEnd(10)}  ` +
            `${"Mass(E)".padEnd(8)}  ` +
            `${"Radius(km)".padEnd(12)}  ` +
            `${"Dist(AU)".padEnd(8)}  ` +
            `${"Rings".padEnd(6)}  ` +
            `${"Atmosphere".padEnd(30)}`
        );
        console.log("-".repeat(width));
        for (const p of planets) {
            console.log(
                `${String(p.PlanetID).padEnd(4)}  ` +
                `${(p.Name ?? "").padEnd(10)}  ` +
                `${num(p.MassEarths, 5).padEnd(8)}  ` +
                `${num(p.RadiusKm, 2).padEnd(12)}  ` +
                `${num(p.DistanceAU, 2).padEnd(8)}  ` +
                `${(p.HasRings ? "Yes" : "No").padEnd(6)}  ` +
                `${(p.Atmosphere ?? "").padEnd(30)}`
            );
        }
        console.log("-".repeat(width));
        console.log(HelpMe.center(`Scan complete. ${planets.length} celestial bodies.`));
        console.log("-".repeat(width));
    }

    // The words of the boss after the decisive battle
    static judge(diameter: number, planets: Planet[]): void {
        console.log();
        console.log(HelpMe.center(`Your blade strikes: ${num(diameter, 2)} AU`));

        if (diameter === 0) {
            console.log(HelpMe.center("✖ Your blade never left its sheath. He-he ;/"));
            console.log(HelpMe.center("Write solarSystemDiameter in Battles."));
            return;
        }
        if (!HelpMe.ledgerIsComplete(planets)) {
            HelpMe.missingPlanetOmen();
            return;
        }
        if (Math.abs(diameter - HelpMe.TrueDiameterAU) > 0.001) {
            console.log(HelpMe.center("✖ The Omen laughs. The skies are wider than your blade."));
            return;
        }
        HelpMe.victory();
    }

    static missingPlanetOmen(): void {
        HelpMe.omen("A celestial body described in ancient scrolls is missing.",
            "The Solar Ledger is incomplete… the cosmos trembles.",
            "Seek the ☠️ cursed path: Minimal API & DB Seed.");
    }

    static omen(...lines: string[]): void {
        console.log(RED);
        console.log(HelpMe.center("⚠️  OMEN OF THE LOST WORLD  ⚠️"));
        for (const line of lines) console.log(HelpMe.center(line));
        process.stdout.write(RESET);
    }

    static victory(): void {
        console.log(YELLOW);
        console.log("*".repeat(width));
        console.log(HelpMe.center("💀  THE OMEN OF THE LOST WORLD IS BROKEN  💀"));
        console.log(HelpMe.center("Nine bodies. One ledger. The skies stop trembling."));
        console.log(HelpMe.center("VICTORY ACHIEVED, UNKINDLED. 🔥"));
        console.log("*".repeat(width));
        process.stdout.write(RESET);
    }

    static printHeader(): void {
        console.log("=".repeat(width));
        console.log(HelpMe.center("⚔️  UNKINDLED COMMAND HUB · BOSS FIGHT  ⚔️"));
        console.log(HelpMe.center("THE SKIES ARE TREMBLING, UNKINDLED..."));
        console.log("=".repeat(width));
    }

    static printChoice(round: number): void {
        console.log();
        console.log(HelpMe.center(`--- ROUND ${round} ---`));
        console.log(HelpMe.center("Choose your battle, Unkindled"));
        console.log();
        console.log(HelpMe.center("[0]  Scan the skies (print the ledger)"));
        console.log(HelpMe.center("[1]  ⚔️ The decisive battle: Solar System diameter"));
        console.log(HelpMe.center("[2]  Count the gases of all atmospheres"));
        console.log(HelpMe.center("[3]  Weigh the average planet"));
        console.log(HelpMe.center("[4]  Count the ringed planets"));
        console.log(HelpMe.center("[exit]  Retreat to the bonfire"));
        console.log();
        process.stdout.write(HelpMe.center("Your choice: "));
    }

    static printFooter(): void {
        console.log("=".repeat(width));
        console.log(HelpMe.center("🔥 FAREWELL, UNKINDLED 🔥"));
        console.log("=".repeat(width));
    }

    static center(text: string): string {
        if (text.length >= width) return text;
        return " ".repeat(Math.floor((width - text.length) / 2)) + text;
    }
}
