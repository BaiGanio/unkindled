import { createInterface } from "node:readline";
import { Battles } from "./Battles.ts";
import { HelpMe } from "./HelpMe.ts";

HelpMe.printHeader();

// Read the answers line by line (works for typing AND for piped input)
const lines = createInterface({ input: process.stdin })[Symbol.asyncIterator]();
let round = 1;

while (true) {
    HelpMe.printChoice(round);

    const next = await lines.next();
    if (next.done) break;                 // no more input: leave quietly
    const choice = next.value.trim().toLowerCase();

    if (choice === "exit") {
        console.log();
        console.log(HelpMe.center("🔥 You rest at the bonfire. Farewell. 🔥"));
        break;
    }

    // Read the ledger every round: it may change while you fight
    const planets = await HelpMe.getPlanets();
    if (planets === null) break;          // the omen was already spoken

    switch (choice) {
        case "0":
            HelpMe.print(planets);
            break;
        case "1":
            HelpMe.judge(Battles.solarSystemDiameter(planets), planets);
            break;
        case "2":
            console.log(HelpMe.center(`Atmosphere components: ${Battles.totalAtmosphereComponents(planets)}`));
            break;
        case "3":
            console.log(HelpMe.center(`Average planet mass (Earths): ${Number(Battles.averageMass(planets).toFixed(3))}`));
            break;
        case "4":
            console.log(HelpMe.center(`Ringed planets: ${Battles.countRings(planets)}`));
            break;
        default:
            console.log();
            console.log(HelpMe.center("✖ The abyss rejects your input... He-he ;/"));
            break;
    }

    // Every battle fought with an incomplete ledger is a lie
    if (["0", "2", "3", "4"].includes(choice) && !HelpMe.ledgerIsComplete(planets)) {
        HelpMe.missingPlanetOmen();
    }

    round++;
}

HelpMe.printFooter();
process.exit(0);
