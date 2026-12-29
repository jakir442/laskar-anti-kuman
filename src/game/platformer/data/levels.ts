import type { LevelDefinition, LevelId } from "../types";
import { LevelBuilder } from "./level-builder";

const start = (id: LevelId) => new LevelBuilder().fight([]).say(`${id}-intro`);

export const LEVELS: LevelDefinition[] = [
  start("ventilation")
    .fight(["small", "small"]).say("tip-sword").gaps(3).jets("gas", 3).say("tip-jet", false)
    .field({ wind: 70 }, "small").say("tip-wind", false).checkpoint()
    .secret("ventilasi", ["pulse", "titan"]).stones(4).fight(["small", "fast", "spiky"]).tower("spiky", "batuk")
    .checkpoint().lifts(2).fight(["armored", "small", "fast"])
    .build({ id: "ventilation", order: 1, name: "Menara Ventilasi", subtitle: "Hembusan angin dan udara pengap", boss: "aerovex", theme: "home" }),
  start("district")
    .fight(["fast", "drone"]).say("tip-drone").lifts(2, "drone").gaps(4, "turret").checkpoint()
    .tower("drone").fight(["turret", "fast", "fast"]).secret("masker", ["pulse", "inferno"]).stones(5, undefined, "drone")
    .checkpoint().elite().say("tip-elite", false).lifts(3, "spiky").fight(["turret", "armored", "drone"])
    .build({ id: "district", order: 2, name: "Distrik Padat", subtitle: "Atap kota, kendaraan angkat, dan drone", boss: "crowdex", theme: "district" }),
  start("medical")
    .fight(["small", "armored"]).jets("laser", 4).say("tip-laser", false).lifts(2).tunnel(["fast", "turret"])
    .checkpoint().secret("periksa", ["pulse", "thunder"]).stones(5, "crumble").say("tip-crumble", false).jets("gas", 4, "turret")
    .fight(["drone", "armored", "fast"]).checkpoint().tower("turret", "stigma").elite().jets("laser", 5)
    .build({ id: "medical", order: 3, name: "Laboratorium Mikroba", subtitle: "Pintu laser dan zona berbahaya", boss: "stigmax", theme: "clinic" }),
  start("foundry")
    .surfaceRun("conveyor-left", ["fast", "turret", "small"]).say("tip-conveyor", false).jets("fire", 4).stones(5, "crumble")
    .checkpoint().surfaceRun("conveyor-right", ["armored", "fast", "drone"]).tunnel(["armored", "fast"]).secret("obat", ["inferno", "titan"])
    .jets("fire", 5, "turret").checkpoint().lifts(3, "spiky").elite().stones(6, "crumble", "drone").fight(["turret", "armored", "fast"])
    .build({ id: "foundry", order: 4, name: "Pabrik Energi", subtitle: "Conveyor, semburan api, lantai runtuh", boss: "pyroclast", theme: "foundry" }),
  start("cryo")
    .surfaceRun("ice", ["small", "fast", "small"]).say("tip-ice", false).fallers("ice", 6, "ice").gaps(5, "spiky", "ice")
    .checkpoint().tunnel(["armored", "fast", "small"], "ice").stones(6, undefined, "spiky").secret("ventilasi", ["inferno", "titan"])
    .tower("drone").checkpoint().fight(["turret", "fast", "armored"], "ice").lifts(3, "drone").fallers("ice", 8, "ice").elite()
    .build({ id: "cryo", order: 5, name: "Fasilitas Beku", subtitle: "Lantai licin dan stalaktit es", boss: "cryovant", theme: "cryo" }),
  start("power")
    .jets("electric", 4, "turret").stones(5, "blink").say("tip-blink", false).fight(["drone", "turret", "fast"])
    .checkpoint().lifts(3, "drone").jets("electric", 5).secret("batuk", ["thunder"]).say("tip-switch", false).tower("turret")
    .checkpoint().stones(6, "blink", "drone").elite().jets("laser", 5, "armored").fight(["turret", "drone", "fast", "armored"])
    .build({ id: "power", order: 6, name: "Pembangkit Listrik", subtitle: "Platform bergantian dan medan listrik", boss: "voltarix", theme: "power" }),
  start("mine")
    .tunnel(["fast", "small", "armored"], "rock").say("tip-rock", false).stones(6, "crumble").jets("spike", 5).checkpoint()
    .fallers("rock", 8).tower("spiky", "periksa").tunnel(["armored", "turret", "fast"], "rock").secret("masker", ["titan"])
    .checkpoint().elite().gaps(6, "fast").jets("spike", 6, "turret").tunnel(["elite", "fast"], "rock").stones(6, "crumble", "spiky")
    .build({ id: "mine", order: 7, name: "Tambang Dalam", subtitle: "Runtuhan, lubang, dan serangan dari bawah", boss: "tremorax", theme: "mine" }),
  start("waste")
    .jets("gas", 5, "armored").lifts(3, "spiky").stones(6, "crumble", "drone").checkpoint()
    .surfaceRun("conveyor-left", ["turret", "fast", "armored"]).jets("gas", 6, "turret").secret("obat", ["toxic", "titan", "thunder"])
    .field({ wind: -90 }, "spiky").checkpoint().lifts(4, "drone").elite().tunnel(["armored", "armored", "fast"])
    .stones(7, "blink").fight(["turret", "drone", "armored", "fast"])
    .build({ id: "waste", order: 8, name: "Zona Limbah", subtitle: "Kabut, jalur sempit, platform bergerak", boss: "toximor", theme: "waste" }),
  start("orbital")
    .field({ gravity: 0.55 }, "drone").say("tip-gravity", false).stones(7, undefined, "spiky").tower("drone", "stigma")
    .checkpoint().field({ gravity: 0.5 }, "spiky").lifts(4, "drone").jets("laser", 5, "turret").secret("ventilasi", ["nebula", "thunder"])
    .checkpoint().elite().stones(8, "blink", "drone").tower("turret").field({ gravity: 0.6, wind: 50 }, "drone")
    .fight(["drone", "drone", "turret", "armored"])
    .build({ id: "orbital", order: 9, name: "Stasiun Orbital", subtitle: "Gravitasi rendah dan pijakan melayang", boss: "nebulord", theme: "orbital" }),
  start("core")
    .jets("fire", 5, "armored").surfaceRun("ice", ["fast", "turret", "fast"]).stones(6, "crumble", "drone").checkpoint()
    .jets("electric", 5, "turret").field({ wind: 90 }, "spiky").tunnel(["armored", "elite"], "rock").secret("batuk", ["titan", "nebula"])
    .checkpoint().lifts(4, "drone").field({ gravity: 0.55 }, "spiky").stones(8, "blink").elite().checkpoint()
    .tower("turret", "stigma").jets("laser", 6, "armored").fight(["elite", "drone", "turret", "fast"])
    .build({ id: "core", order: 10, name: "Benteng Inti", subtitle: "Seluruh tantangan dalam satu benteng", boss: "omega", theme: "core" }),
];

export function getLevel(id: LevelId): LevelDefinition {
  const level = LEVELS.find((item) => item.id === id);
  if (!level) throw new Error(`Level tidak dikenal: ${id}`);
  return level;
}
