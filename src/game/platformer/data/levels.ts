import type { LevelDefinition, LevelId } from "../types";
import { LevelBuilder } from "./level-builder";

const start = (id: LevelId) => new LevelBuilder().fight([]).say(`${id}-intro`);

export const LEVELS: LevelDefinition[] = [
  start("ventilation").bonus("speed", "sekar").hills("small")
    .fight(["small", "small"]).say("tip-sword").gaps(3).jets("gas", 3).say("tip-jet", false)
    .field({ wind: 70 }, "small").say("tip-wind", false).checkpoint()
    .secret("ventilasi", ["pulse", "titan"]).stones(4).fight(["small", "fast", "spiky"]).tower("spiky", "batuk")
    .checkpoint().lifts(2).fight(["armored", "small", "fast"])
    .siege(["small","small","small"],["fast","spiky"]).climb("spiky").field({wind:-80},"small").checkpoint().fork(["fast","armored","small"]).jets("gas",4,"spiky").siege(["fast","fast"],["armored","spiky"],["elite"]).checkpoint().gaps(5,"small").stones(5)
    .hills("small").puzzle("order").bonus("giant").cliff().checkpoint().puzzle("lamps").bonus("speed","kancil").hills("fast").siege(["small","spiky","fast"],["armored","drone"]).checkpoint()
    .build({ id: "ventilation", order: 1, name: "Menara Ventilasi", subtitle: "Hembusan angin dan udara pengap", boss: "aerovex", theme: "home" }),
  start("district").bonus("speed", "elang").hills("fast")
    .fight(["fast", "drone"]).say("tip-drone").lifts(2, "drone").gaps(4, "turret").checkpoint()
    .tower("drone").fight(["turret", "fast", "fast"]).secret("masker", ["pulse", "inferno"]).stones(5, undefined, "drone")
    .checkpoint().elite().say("tip-elite", false).lifts(3, "spiky").fight(["turret", "armored", "drone"])
    .siege(["fast","drone"],["turret","turret","fast"]).climb("drone").lifts(3,"drone").checkpoint().fork(["turret","armored","fast"]).field({wind:60},"turret").siege(["drone","drone","drone"],["armored","fast","fast"],["elite","turret"]).checkpoint().gaps(6,"fast").stones(6,undefined,"turret").tower("drone")
    .puzzle("riddle").hills("fast").bonus("spirit","sekar").cliff().checkpoint().puzzle("memory").bonus("magnet","badak").hills("turret").cliff(true).checkpoint()
    .build({ id: "district", order: 2, name: "Distrik Padat", subtitle: "Atap kota, kendaraan angkat, dan drone", boss: "crowdex", theme: "district" }),
  start("medical").bonus("speed", "badak").hills("small")
    .fight(["small", "armored"]).jets("laser", 4).say("tip-laser", false).lifts(2).tunnel(["fast", "turret"])
    .checkpoint().secret("periksa", ["pulse", "thunder"]).stones(5, "crumble").say("tip-crumble", false).jets("gas", 4, "turret")
    .fight(["drone", "armored", "fast"]).checkpoint().tower("turret", "stigma").elite().jets("laser", 5)
    .siege(["small","armored"],["turret","fast","drone"]).climb("turret").jets("gas",5,"fast").checkpoint().fork(["drone","armored","turret"]).stones(6,"crumble","spiky").siege(["fast","fast","turret"],["armored","armored"],["elite","drone"]).checkpoint().jets("laser",6,"fast").lifts(3,"drone").tunnel(["turret","armored","fast"])
    .puzzle("lamps").cliff().bonus("giant","elang").hills("armored").checkpoint().puzzle("riddle").bonus("spirit").puzzle("order").siege(["drone","turret"],["elite"]).checkpoint()
    .build({ id: "medical", order: 3, name: "Laboratorium Mikroba", subtitle: "Pintu laser dan zona berbahaya", boss: "stigmax", theme: "clinic" }),
  start("foundry").bonus("speed", "kancil").hills("fast")
    .surfaceRun("conveyor-left", ["fast", "turret", "small"]).say("tip-conveyor", false).jets("fire", 4).stones(5, "crumble")
    .checkpoint().surfaceRun("conveyor-right", ["armored", "fast", "drone"]).tunnel(["armored", "fast"]).secret("obat", ["inferno", "titan"])
    .jets("fire", 5, "turret").checkpoint().lifts(3, "spiky").elite().stones(6, "crumble", "drone").fight(["turret", "armored", "fast"])
    .siege(["armored","fast"],["turret","drone","fast"]).climb("drone").surfaceRun("conveyor-left",["turret","armored","fast"]).checkpoint().fork(["armored","turret","armored"]).jets("fire",6,"fast").siege(["fast","fast","fast"],["armored","turret","turret"],["elite","drone"]).checkpoint().stones(7,"crumble","spiky").jets("fire",4,"armored").tower("turret")
    .cliff().puzzle("memory").bonus("speed","badak").hills("armored").checkpoint().puzzle("order").cliff(true).bonus("giant","elang").hills("fast").checkpoint()
    .build({ id: "foundry", order: 4, name: "Pabrik Energi", subtitle: "Conveyor, semburan api, lantai runtuh", boss: "pyroclast", theme: "foundry" }),
  start("cryo").bonus("speed", "sekar").hills("armored")
    .surfaceRun("ice", ["small", "fast", "small"]).say("tip-ice", false).fallers("ice", 6, "ice").gaps(5, "spiky", "ice")
    .checkpoint().tunnel(["armored", "fast", "small"], "ice").stones(6, undefined, "spiky").secret("ventilasi", ["inferno", "titan"])
    .tower("drone").checkpoint().fight(["turret", "fast", "armored"], "ice").lifts(3, "drone").fallers("ice", 8, "ice").elite()
    .siege(["fast","fast","spiky"],["armored","turret"]).climb("spiky").fallers("ice",8,"ice").checkpoint().fork(["armored","fast","armored"]).surfaceRun("ice",["turret","fast","armored"]).siege(["drone","drone","fast"],["armored","armored","spiky"],["elite","turret"]).checkpoint().gaps(6,"turret","ice").tunnel(["fast","fast","armored"],"ice").stones(7,undefined,"drone")
    .puzzle("order").hills("fast").bonus("giant","elang").cliff(true).checkpoint().puzzle("lamps").bonus("magnet","kancil").puzzle("riddle").hills("small").checkpoint()
    .build({ id: "cryo", order: 5, name: "Fasilitas Beku", subtitle: "Lantai licin dan stalaktit es", boss: "cryovant", theme: "cryo" }),
  start("power").bonus("speed", "elang").hills("small")
    .jets("electric", 4, "turret").stones(5, "blink").say("tip-blink", false).fight(["drone", "turret", "fast"])
    .checkpoint().lifts(3, "drone").jets("electric", 5).secret("batuk", ["thunder"]).say("tip-switch", false).tower("turret")
    .checkpoint().stones(6, "blink", "drone").elite().jets("laser", 5, "armored").fight(["turret", "drone", "fast", "armored"])
    .siege(["drone","drone","turret"],["fast","armored","fast"]).climb("turret").jets("electric",6,"drone").checkpoint().fork(["turret","drone","turret"]).stones(7,"blink","spiky").siege(["turret","turret","drone"],["armored","fast","drone"],["elite","turret"]).checkpoint().lifts(4,"drone").jets("laser",6,"fast").tower("drone")
    .puzzle("lamps").cliff().bonus("spirit","kancil").puzzle("memory").checkpoint().hills("turret").bonus("speed","sekar").puzzle("order").cliff(true).checkpoint()
    .build({ id: "power", order: 6, name: "Pembangkit Listrik", subtitle: "Platform bergantian dan medan listrik", boss: "voltarix", theme: "power" }),
  start("mine").bonus("speed", "badak").hills("armored")
    .tunnel(["fast", "small", "armored"], "rock").say("tip-rock", false).stones(6, "crumble").jets("spike", 5).checkpoint()
    .fallers("rock", 8).tower("spiky", "periksa").tunnel(["armored", "turret", "fast"], "rock").secret("masker", ["titan"])
    .checkpoint().elite().gaps(6, "fast").jets("spike", 6, "turret").tunnel(["elite", "fast"], "rock").stones(6, "crumble", "spiky")
    .siege(["armored","armored"],["fast","fast","spiky"]).climb("spiky").tunnel(["armored","fast","turret"],"rock").checkpoint().fork(["armored","armored","fast"],"shield").fallers("rock",10).siege(["fast","fast","fast"],["armored","turret","spiky"],["elite","elite"]).checkpoint().jets("spike",7,"armored").stones(7,"crumble","drone").tower("turret")
    .hills("armored").puzzle("riddle").bonus("giant","elang").cliff(true).checkpoint().puzzle("memory").hills("fast").bonus("magnet","sekar").cliff().checkpoint()
    .build({ id: "mine", order: 7, name: "Tambang Dalam", subtitle: "Runtuhan, lubang, dan serangan dari bawah", boss: "tremorax", theme: "mine" }),
  start("waste").bonus("speed", "sekar").hills("fast")
    .jets("gas", 5, "armored").lifts(3, "spiky").stones(6, "crumble", "drone").checkpoint()
    .surfaceRun("conveyor-left", ["turret", "fast", "armored"]).jets("gas", 6, "turret").secret("obat", ["toxic", "titan", "thunder"])
    .field({ wind: -90 }, "spiky").checkpoint().lifts(4, "drone").elite().tunnel(["armored", "armored", "fast"])
    .stones(7, "blink").fight(["turret", "drone", "armored", "fast"])
    .siege(["turret","armored","drone"],["fast","fast","spiky"]).climb("drone").jets("gas",6,"fast").checkpoint().fork(["turret","armored","turret"]).surfaceRun("conveyor-right",["armored","drone","fast"]).siege(["drone","drone","turret"],["armored","armored","fast"],["elite","drone","drone"]).checkpoint().lifts(4,"spiky").stones(7,"crumble","turret").tower("drone")
    .puzzle("memory").cliff().bonus("spirit","badak").hills("turret").checkpoint().puzzle("lamps").puzzle("riddle").bonus("speed","elang").cliff(true).checkpoint()
    .build({ id: "waste", order: 8, name: "Zona Limbah", subtitle: "Kabut, jalur sempit, platform bergerak", boss: "toximor", theme: "waste" }),
  start("orbital").bonus("speed", "kancil").hills("small")
    .field({ gravity: 0.55 }, "drone").say("tip-gravity", false).stones(7, undefined, "spiky").tower("drone", "stigma")
    .checkpoint().field({ gravity: 0.5 }, "spiky").lifts(4, "drone").jets("laser", 5, "turret").secret("ventilasi", ["nebula", "thunder"])
    .checkpoint().elite().stones(8, "blink", "drone").tower("turret").field({ gravity: 0.6, wind: 50 }, "drone")
    .fight(["drone", "drone", "turret", "armored"])
    .siege(["drone","drone","spiky"],["turret","turret","drone"]).climb("drone").field({gravity:0.5},"turret").checkpoint().fork(["drone","turret","drone"],"shield").stones(8,"blink","spiky").siege(["drone","drone","drone"],["armored","turret","spiky"],["elite","drone","turret"]).checkpoint().jets("electric",6,"drone").lifts(4,"turret").field({gravity:0.55,wind:-60},"spiky")
    .puzzle("order").hills("turret").bonus("spirit","sekar").cliff(true).checkpoint().puzzle("lamps").puzzle("memory").bonus("giant","badak").hills("fast").checkpoint()
    .build({ id: "orbital", order: 9, name: "Stasiun Orbital", subtitle: "Gravitasi rendah dan pijakan melayang", boss: "nebulord", theme: "orbital" }),
  start("core").bonus("speed", "badak").hills("armored")
    .jets("fire", 5, "armored").surfaceRun("ice", ["fast", "turret", "fast"]).stones(6, "crumble", "drone").checkpoint()
    .jets("electric", 5, "turret").field({ wind: 90 }, "spiky").tunnel(["armored", "elite"], "rock").secret("batuk", ["titan", "nebula"])
    .checkpoint().lifts(4, "drone").field({ gravity: 0.55 }, "spiky").stones(8, "blink").elite().checkpoint()
    .tower("turret", "stigma").jets("laser", 6, "armored").fight(["elite", "drone", "turret", "fast"])
    .siege(["armored","turret","drone"],["fast","fast","spiky"],["elite"]).climb("turret").jets("gas",6,"armored").checkpoint().fork(["elite","turret","armored"],"shield").fallers("ice",8,"ice").siege(["drone","drone","turret"],["armored","armored","fast"],["elite","elite"]).checkpoint().surfaceRun("conveyor-left",["armored","drone","turret"]).stones(8,"crumble","spiky").climb("drone").siege(["turret","turret","fast"],["elite","drone","drone"])
    .puzzle("riddle").cliff().bonus("giant","elang").puzzle("order").checkpoint().hills("armored").puzzle("lamps").bonus("spirit","sekar").puzzle("memory").cliff(true).checkpoint()
    .build({ id: "core", order: 10, name: "Benteng Inti", subtitle: "Seluruh tantangan dalam satu benteng", boss: "omega", theme: "core" }),
];

export function getLevel(id: LevelId): LevelDefinition {
  const level = LEVELS.find((item) => item.id === id);
  if (!level) throw new Error(`Level tidak dikenal: ${id}`);
  return level;
}
