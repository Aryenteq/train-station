import { Component } from '@angular/core';
import { FormsModule } from '@angular/forms';
import { buildings, hyperloopCargoRoutes, internationalCargoBase, maglevPassengerGold, routes, specialRoutes, standardCargoXp, tiers, locomotiveProfit, types } from './game-data';

type Engine = keyof typeof types;
type Kind = 'cargo' | 'passenger' | 'mail' | 'xp';
type Wagon = { kind: Kind; count: number | null; capacity: number | null; bonus: number | null; material?: string };

@Component({
  selector: 'train-calculator',
  imports: [FormsModule],
  templateUrl: './calculator.html',
})
export class Calculator {
  readonly engines = Object.keys(types) as Engine[];
  readonly types = types;
  readonly tiers = tiers;
  readonly kinds: Kind[] = ['cargo', 'passenger', 'mail', 'xp'];
  readonly kindLabels = {cargo: 'Materials', passenger: 'Passengers', mail: 'Mail', xp: 'Special (XP)'};
  readonly costUnits = ['Gold', 'Fuel', 'U-235', 'Other material'];
  readonly icons: Record<string, string> = {};
  readonly specialRoutes = specialRoutes;
  readonly buildings = buildings.map(building => ({...building, checked: true}));
  private readonly format = new Intl.NumberFormat(undefined, {maximumFractionDigits: 2});

  international = false;
  engine: Engine = 's';
  tier = 0;
  isSet = false;
  cargoTrain = true;
  setBonus: number | null = null;
  get loco() { return locomotiveProfit[this.engine][this.tier]; }
  cost: number | null = null;
  costUnit = 'Gold';
  private readonly cargoWagons: Wagon[] = [{kind: 'cargo', count: null, capacity: null, bonus: null}];
  private readonly passengerWagons: Wagon[] = [{kind: 'passenger', count: null, capacity: null, bonus: null}];
  get wagons() { return this.cargoTrain ? this.cargoWagons : this.passengerWagons; }
  sort: 'minutes' | 'yield' | 'rate' = 'minutes';
  unload = false;

  constructor() {
    fetch('icons/manifest.json').then(response => response.ok ? response.json() : {})
      .then(icons => Object.assign(this.icons, icons)).catch(() => undefined);
  }

  get slots() { return this.tier + 1; }
  get count() { return this.wagons.reduce((sum, wagon) => sum + Number(wagon.count), 0); }
  get activeSetBonus() { return this.isSet ? Number(this.setBonus) : 0; }
  get hasCargo() { return this.wagons.some(wagon => wagon.kind === 'cargo'); }
  get hasGold() { return this.wagons.some(wagon => wagon.kind === 'mail' || wagon.kind === 'passenger'); }
  get unit() { return this.hasCargo ? 'Materials' : this.hasGold ? 'Gold' : 'XP'; }
  get availableKinds() { return this.kinds.filter(kind => kind === 'xp' || (kind === 'cargo') === this.cargoTrain); }
  get orderedBuildings() {
    return [...this.buildings].sort((a, b) => Number(this.applies(b)) - Number(this.applies(a)));
  }
  get applicableBuildings() { return this.buildings.filter(building => this.applies(building)); }
  buildingDescription(building: (typeof this.buildings)[number]) {
    const engine = building.engine ? this.types[building.engine as Engine] + ' locomotives' : 'all locomotive types';
    const load = building.kind === 'cargo' ? 'material capacity' : 'passenger and mail capacity';
    return `Increases international ${load} for ${engine}.`;
  }
  wikiBuilding(name: string) {
    return 'https://trainstation.fandom.com/wiki/' + encodeURIComponent(name.replaceAll(' ', '_'));
  }
  get buildingBonus() {
    return this.applicableBuildings.reduce((sum, building) => sum + (building.checked ? building.bonus : 0), 0);
  }

  applies(building: (typeof this.buildings)[number]) {
    return building.kind === (this.hasCargo ? 'cargo' : 'gold') && (!building.engine || this.engine === building.engine);
  }

  selectTier(tier: number) {
    this.tier = tier;
    this.resetEngine();
  }

  resetEngine() {
    this.costUnit = this.tier ? 'Gold' : this.engine === 'd' ? 'Fuel' : 'em'.includes(this.engine) ? 'U-235' : 'Gold';
  }

  selectCargoTrain(cargo: boolean) {
    this.cargoTrain = cargo;
  }

  addWagon() {
    this.wagons.push({kind: this.wagons.find(wagon => wagon.kind !== 'xp')?.kind ?? (this.cargoTrain ? 'cargo' : 'passenger'), count: null, capacity: null, bonus: null});
  }

  useCapacity(kind: Kind) {
    return kind === 'passenger' || kind === 'mail';
  }

  profitLabel(engine: Engine, tier: number, kind: 'cargo' | 'passenger') {
    const multiplier = this.profitMultiplier(engine, tier, kind);
    if (multiplier === null) return '?';
    const bonus = Math.round(multiplier * 100 - 100);
    return (bonus >= 0 ? '+' : '') + bonus + '%';
  }

  private profitMultiplier(engine: Engine, tier: number, kind: 'cargo' | 'passenger') {
    const profitType = engine === 'e' && kind === 'cargo' ? 's' : engine;
    const profit = locomotiveProfit[profitType][tier];
    return profit === null ? null : profit / 100;
  }

  fmt(value: number) { return this.format.format(value); }

  time(minutes: number) {
    if (minutes % 1440 === 0) return minutes / 1440 + ' d';
    if (minutes % 60 === 0) return minutes / 60 + ' h';
    return minutes + ' min';
  }

  specialRouteStatus(route: (typeof specialRoutes)[number]) {
    if (route.engine && route.engine !== this.engine) return 'Different locomotive required';
    if (route.cargoOnly && !this.hasCargo) return 'Cargo wagons required';
    return '';
  }

  get error() {
    if (this.loco === null) {
      return 'Profit is unverified for this locomotive type and tier.';
    }
    if (!this.wagons.length) return 'Add a wagon group to calculate yields.';
    if (this.wagons.some(wagon => !Number.isInteger(wagon.count) || Number(wagon.count) < 1)) return 'Enter a positive count for each wagon group.';
    if (this.hasCargo && this.hasGold) return 'Choose either materials or passengers and mail.';
    if (this.international && !this.hasCargo && !this.hasGold) return 'Add a wagon that can carry a delivery.';
    if (this.wagons.some(wagon => this.useCapacity(wagon.kind) && wagon.capacity === null)) return 'Enter passengers or mail per wagon for each group.';
    const amounts = [this.activeSetBonus, this.international ? 0 : this.cost, this.loco, ...this.wagons.flatMap(w => [w.bonus, this.useCapacity(w.kind) ? w.capacity : 0])];
    if (amounts.some(amount => Number(amount) < 0)) return 'Use zero or a positive number for amounts and bonuses.';
    return '';
  }

  private multiplier(kind: Kind) {
    const cargoRate = kind === 'cargo' || (kind === 'xp' && !this.international);
    return this.profitMultiplier(this.engine, this.tier, cargoRate ? 'cargo' : 'passenger') ?? 0;
  }

  get usesHyperloopCargoRoutes() { return this.engine === 'h' && this.hasCargo; }

  get hasVerifiedCargoRoutes() {
    return this.hasCargo && ['d', 'm', 'h'].includes(this.engine);
  }

  private standardCargoRoutes(): typeof routes {
    const maglev = this.engine === 'm';
    const candidates = routes.map((route): (typeof routes)[number] => {
      const [minutes, level, mass, passenger, mail, xp, docks, towns] = route;
      if (minutes === 6) return [5, level, maglev ? 7 : 8, passenger, mail, xp,
        [maglev ? 'Northfield Factory' : 'Northfield Manufactory'], towns];
      if (minutes === 60) return [minutes, level, maglev ? 27 : 28, passenger, mail, xp, ['Red Bridge Building Site'], towns];
      const names: Record<number, string> = {
        240: 'Ash County Storehouse', 360: 'Pike Hill Kilns',
        600: maglev ? 'Nordic Shipyard' : 'Nordic Wharf', 720: 'Old Horse Metalworks',
        1440: 'Black Mountain Loggers', 2880: 'Seaside Port', 10080: 'Transcontinental Cargo',
      };
      return [minutes, level, mass, passenger, mail, xp, names[minutes] ? [names[minutes]] : docks, towns];
    });
    candidates.push([7, 80, 69, 0, 0, 0, ['Metropolis'], []]);
    if (maglev) candidates.push([15, 230, 28, 0, 0, 0, ['Mars'], []]);
    return candidates;
  }

  get usesMaglevTownRoutes() { return this.engine === 'm' && this.hasGold; }

  get includesJourneyXp() { return this.hasVerifiedCargoRoutes || this.usesMaglevTownRoutes; }

  private maglevTownRoutes(): typeof routes {
    const names: Record<number, string> = {5: 'Grasslands', 600: 'Great Fjords', 1080: 'Carnival City'};
    const candidates = routes.map((route): (typeof routes)[number] => {
      const [duration, level, mass, , , xp, docks, towns] = route;
      const minutes = duration === 6 ? 5 : duration;
      const gold = maglevPassengerGold[minutes];
      return [minutes, level, mass, gold, gold / 15, xp, docks, names[minutes] ? [names[minutes]] : towns];
    });
    for (const route of specialRoutes) {
      if (!this.specialRouteStatus(route)) {
        const gold = maglevPassengerGold[route.minutes];
        candidates.push([route.minutes, route.level, 0, gold, gold / 15, 0, [], [route.name]]);
      }
    }
    return candidates;
  }

  get localResults() {
    const candidates = this.usesHyperloopCargoRoutes
      ? hyperloopCargoRoutes.map(route => [route.minutes, this.hyperloopRouteLevel(route.name), route.base, 0, 0, route.xp, [route.name], [route.name]] as (typeof routes)[number])
      : this.hasVerifiedCargoRoutes ? this.standardCargoRoutes()
      : this.usesMaglevTownRoutes ? this.maglevTownRoutes() : routes;
    const boost = 1 + this.activeSetBonus / 100;
    const results = candidates.map(([minutes, level, cargo, passenger, mail, xp, docks, towns]) => {
      const base = {cargo, passenger, mail, xp};
      const earned = {cargo: 0, passenger: 0, mail: 0, xp: 0};
      const materialYields = new Map<string, number>();
      let journeyXp = 0;
      const baseJourneyXp = this.usesHyperloopCargoRoutes ? xp : standardCargoXp[minutes]?.[this.engine === 'm' ? 1 : 0] ?? 0;
      for (const wagon of this.wagons) {
        const capacity = this.useCapacity(wagon.kind) ? Number(wagon.capacity) : 1;
        const wagonBoost = 1 + Number(wagon.bonus) / 100;
        const locomotiveBoost = this.multiplier(wagon.kind);
        // Dispatch previews apply the locomotive multiplier before the wagon bonus
        // and round up without snapping near-integers to the boundary.
        const roundedYield = this.hasVerifiedCargoRoutes && wagon.kind === 'cargo'
          ? Math.ceil(base.cargo * locomotiveBoost * wagonBoost * boost)
          : this.usesMaglevTownRoutes && (wagon.kind === 'passenger' || wagon.kind === 'mail')
            ? Math.ceil(capacity * wagonBoost * base[wagon.kind] * locomotiveBoost * boost)
            : Math.round(base[wagon.kind] * capacity * wagonBoost * locomotiveBoost * boost);
        const total = roundedYield * Number(wagon.count);
        earned[wagon.kind] += total;
        if (wagon.kind === 'cargo') {
          const material = wagon.material?.trim() || 'Unspecified';
          materialYields.set(material, (materialYields.get(material) ?? 0) + total);
        }
        if (this.includesJourneyXp && wagon.kind !== 'xp') {
          journeyXp += this.roundDeliveryUnit(baseJourneyXp * locomotiveBoost * boost) * Number(wagon.count);
        }
      }
      const gold = earned.passenger + earned.mail;
      const netGold = gold - (this.costUnit === 'Gold' ? Number(this.cost) : 0);
      const yieldValue = this.hasCargo ? earned.cargo : this.hasGold ? netGold : earned.xp;
      const names = this.hasCargo ? docks : towns;
      let index = this.engine === 'e' ? 1 : 0;
      if (this.hasCargo && minutes === 60) index = this.engine === 'e' ? 2 : this.engine === 'd' ? 1 : 0;
      if (this.hasCargo && (minutes === 6 && this.engine === 'm' || minutes === 120 && this.engine === 'h')) index = 1;
      return {minutes, level, name: names[index] ?? names[0], unlock: (this.usesHyperloopCargoRoutes ? hyperloopCargoRoutes.find(route => route.name === names[0])?.unlock : '')
        || specialRoutes.find(route => route.name.toLowerCase() === names[0].toLowerCase())?.unlock, gold, netGold, cargo: earned.cargo,
        materialYields: [...materialYields], xp: earned.xp + journeyXp,
        yield: yieldValue, rate: yieldValue * 60 / minutes / this.slots};
    });
    const sort = this.sort;
    return results.sort((a, b) => sort === 'minutes' ? a.minutes - b.minutes : b[sort] - a[sort]);
  }

  private hyperloopRouteLevel(name: string) {
    return specialRoutes.find(route => route.name === name)?.level ?? 1;
  }

  get delivery() {
    const capacityMultiplier = 1 + this.buildingBonus / 100;
    const materialYields = new Map<string, number>();
    const baseMaterials = this.engine === 'm' || this.engine === 'h'
      ? internationalCargoBase[this.engine]
      : internationalCargoBase.s;
    let capacity = 0;
    let passengersConsumed = 0;
    let mailConsumed = 0;
    for (const wagon of this.wagons) {
      if (wagon.kind === 'xp') continue;
      const wagonBoost = (1 + Number(wagon.bonus) / 100)
        * (1 + this.activeSetBonus / 100) * capacityMultiplier;
      if (wagon.kind === 'cargo') {
        const perWagon = this.roundDeliveryUnit(baseMaterials * this.multiplier(wagon.kind) * wagonBoost);
        const total = perWagon * Number(wagon.count);
        const material = wagon.material?.trim() || 'Unspecified';
        materialYields.set(material, (materialYields.get(material) ?? 0) + total);
        capacity += total;
        continue;
      }
      const adjustedLoad = Number(wagon.capacity) * (1 + Number(wagon.bonus) / 100)
        * (1 + this.activeSetBonus / 100) * capacityMultiplier;
      const loadPerWagon = this.roundDeliveryUnit(adjustedLoad);
      const goldPerUnit = wagon.kind === 'passenger' ? 15 : 1;
      const goldPerWagon = this.roundDeliveryUnit(loadPerWagon * goldPerUnit * this.multiplier(wagon.kind) * .75);
      capacity += goldPerWagon * Number(wagon.count);
      if (wagon.kind === 'passenger') passengersConsumed += loadPerWagon * Number(wagon.count);
      else mailConsumed += loadPerWagon * Number(wagon.count);
    }
    capacity = Math.round(capacity);
    const unloadMultiplier = this.unload ? 1.1 : 1;
    const materials = [...materialYields].map(([name, amount]) => ({
      name, amount: Math.round(amount * unloadMultiplier),
    }));
    const delivered = materials.length
      ? materials.reduce((sum, material) => sum + material.amount, 0)
      : Math.round(capacity * unloadMultiplier);
    return {capacity, delivered, materials, passengersConsumed, mailConsumed};
  }

  private roundDeliveryUnit(amount: number) {
    // Decimal multipliers can put an exact integer just above its boundary in binary floating point.
    return Math.ceil(amount - Math.abs(amount) * Number.EPSILON * 4);
  }
}
