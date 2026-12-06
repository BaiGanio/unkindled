import { readFileSync } from "node:fs";
import type { Planet } from "./Planet.ts";

export class HelpMe {
    static readPlanets(): Planet[] {
        const json = readFileSync("planets.json", "utf8");
        return JSON.parse(json) as Planet[];
    }

    // Like C# "0.###": round to max N decimals, drop trailing zeros.
    static num(value: number | null | undefined, decimals: number): string {
        return String(Number((value ?? 0).toFixed(decimals)));
    }

    static textColorizer(text: string): void {
        // ANSI color codes: 30-37 normal, 90-97 bright (like ConsoleColor).
        const colors = [30, 31, 32, 33, 34, 35, 36, 37, 90, 91, 92, 93, 94, 95, 96, 97];
        const color = colors[Math.floor(Math.random() * colors.length)];
        console.log(`\x1b[${color}m${text}\x1b[0m`);
        // console.log(`${text} -> ${color}`);
    }
}
