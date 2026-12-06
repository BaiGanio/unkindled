import type { Planet } from "./Planet.ts";

// ⚔️ THE BATTLES OF THE OMEN
// Your fight starts in solarSystemDiameter.
// The other battles are already won. Read them — they are your hints.
export class Battles {
    // ⚔️ YOUR FIGHT
    // The diameter of the Solar System (in AU) is twice the distance
    // of the farthest celestial body from the Sun.
    static solarSystemDiameter(planets: Planet[]): number {
        const farthest = Math.max(...planets.map(p => p.DistanceAU ?? 0));
        return farthest * 2;
    }

    // How many gases, in all atmospheres together?
    static totalAtmosphereComponents(planets: Planet[]): number {
        return planets.reduce((sum, p) => sum + (p.Atmosphere?.trim() ? p.Atmosphere.split(",").length : 0), 0);
    }

    // The average mass, in Earths
    static averageMass(planets: Planet[]): number {
        return planets.reduce((sum, p) => sum + (p.MassEarths ?? 0), 0) / planets.length;
    }

    // How many wear rings?
    static countRings(planets: Planet[]): number {
        return planets.filter(p => p.HasRings === true).length;
    }
}
