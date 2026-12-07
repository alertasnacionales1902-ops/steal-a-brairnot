import * as THREE from 'three';
import {
  buildLuckyBlockModel,
  buildTralaleroTralalaModel,
  buildCocofantoElefantoModel,
  buildLaVacaSaturnoModel,
  buildLiriliLarilaModel,
  buildCapuchinoAssassinoModel,
  buildPipiKiwModel,
  buildBallerinaCapuchinaModel,
  buildMastodonticoTelepiedoneModel,
  buildAgarriniLaPaliniModel,
  buildLeAbrancinniPatatasModel,
  buildBonecaAmbalabuModel,
  buildLaEsokSekolahModel,
  buildTimChesseModel,
  buildNoobininiPizzaniniModel,
  buildFlurifluraModel,
  buildTalpaDiFeroModel,
  buildSvininaBombardinoModel,
  buildTirilikalikaModel,
  buildRhinoTosterinoModel,
  buildFrigoCameloModel,
  buildAntoniooModel,
  buildGarbagzillaModel,
  buildGigalitraktrosSpidodobosModel,
  buildCanneloniDragoniModel,
  buildSunculusFerrisModel,
  buildDiggoBlockModel,
  buildTractoroDinosauroModel,
  buildLaSuperiorCombinacionModel,
  buildJobJobJobSahurModel,
  buildOrcaleroOrcalaModel,
  buildTiramisubmariniModel,
  buildBeariniGuardiniModel,
  buildHotHotspotModel,
  buildLosGigalitraktrosModel,
  buildLosTractoritosModel,
  buildJetzillaModel,
  buildElToroPistoloroModel,
  buildWreckzillaModel,
  buildVulkarionModel,
  buildStrawberryElephantModel,
  buildLaGrandeCombinacionModel,
  buildIlChancleDiMamaModel,
  buildLasVacasSaturnoSaturnitasModel,
  buildBlablaCarModel,
  buildLaCorreaDiPapaModel,
  buildRodeloDonaModel,
  buildElCastigoCombinacionModel,
  buildTocTocSahurModel,
  buildDinGoriGorgoniModel,
  buildTimerOctopusiModel,
  buildSuperCannoneModel,
  BrainrotModelNodes,
  LuckyBlockTheme,
} from './BrainrotModels';

export type BrainrotType =
  | 'coconut'
  | 'liri_liri_larila'
  | 'tim_chesse'
  | 'noobinini_pizzanini'
  | 'fluriflura'
  | 'talpa_di_fero'
  | 'svinina_bombardino'
  | 'pipi_kiw'
  | 'boneca_ambalabu'
  | 'six_seven'
  | 'capuchino_asasino'
  | 'ballerina_capuchina'
  | 'mastodontico_telepidione'
  | 'agarrini_la_palini'
  | 'le_abrancinni_patatas'
  | 'la_esok_sekolah'
  | 'fishini_mechinini'
  | 'lucky_block'
  | 'lucky_block_mythic'
  | 'lucky_block_secret'
  | 'lucky_block_eternal'
  | 'lucky_block_admin'
  | 'tralalero_tralala'
  | 'cocofanto_elefanto'
  | 'la_vaca_saturno'
  | 'tirilikalika_tirilikalika'
  | 'rhino_tosterino'
  | 'frigo_camelo'
  | 'antonioo'
  | 'garbagzilla'
  | 'gigalitraktros_spidodobos'
  | 'canneloni_dragoni'
  | 'sunculus_ferris'
  | 'diggoblock'
  | 'tractoro_dinosauro'
  | 'la_superior_combinacion'
  | 'job_job_job_sahur'
  | 'orcalero_orcala'
  | 'tiramisubmarini'
  | 'bearini_guardini'
  | 'hot_hotspot'
  | 'los_gigalitraktros'
  | 'los_tractoritos'
  | 'jetzilla'
  | 'el_toro_pistoloro'
  | 'wreckzilla'
  | 'vulkarion'
  | 'strawberry_elephant'
  | 'la_grande_combinacion'
  | 'il_chancle_di_mama'
  | 'las_vacas_saturno_saturnitas'
  | 'blabla_car'
  | 'la_correa_di_papa'
  | 'rodelo_dona'
  | 'el_castigo_combinacion'
  | 'toc_toc_sahur'
  | 'din_gori_gorgoni'
  | 'timer_octopusi'
  | 'super_cannone';

export type WaveMutationType =
  | 'normal'
  | 'zombie'
  | 'galactica'
  | 'cheese'
  | 'gold'
  | 'rainbow'
  | 'frost'
  | 'magma';

export type BrainrotMutationType = WaveMutationType;

export interface BrainrotMutation {
  type: WaveMutationType;
  name: string;
  emoji: string;
  boostPercent: number;
  label?: string;
  incomeMultiplier?: number;
}

export interface BrainrotData {
  id: BrainrotType;
  name: string;
  rarity: 'Común' | 'Raro' | 'Épico' | 'Legendario' | 'Eternal' | 'Absolute' | 'Mythic' | 'Brainrot God' | 'Secret' | 'GOAT' | 'Modded';
  price: number;
  incomePerSec: number;
  color: number;
  speechText?: string;
  customDrop?: BrainrotType;
  mutation?: BrainrotMutation;
}

export function parseMoneyString(input: string): number {
  if (!input) return 0;
  const s = input.trim().toLowerCase().replace(/\s+/g, '');
  if (!s) return 0;

  let multiplier = 1;
  let numStr = s;

  if (s.endsWith('qi') || s.endsWith('quintillon') || s.endsWith('quintillones')) {
    multiplier = 1e18;
    numStr = s.replace(/(qi|quintillon|quintillones)$/, '');
  } else if (s.endsWith('qa') || s.endsWith('cuatrillon') || s.endsWith('cuatrillones')) {
    multiplier = 1e15;
    numStr = s.replace(/(qa|cuatrillon|cuatrillones)$/, '');
  } else if (s.endsWith('t') || s.endsWith('trillon') || s.endsWith('trillones')) {
    multiplier = 1e12;
    numStr = s.replace(/(t|trillon|trillones)$/, '');
  } else if (s.endsWith('b') || s.endsWith('billon') || s.endsWith('billones')) {
    multiplier = 1e9;
    numStr = s.replace(/(b|billon|billones)$/, '');
  } else if (s.endsWith('m') || s.endsWith('millon') || s.endsWith('millones')) {
    multiplier = 1e6;
    numStr = s.replace(/(m|millon|millones)$/, '');
  } else if (s.endsWith('k') || s.endsWith('mil')) {
    multiplier = 1e3;
    numStr = s.replace(/(k|mil)$/, '');
  }

  numStr = numStr.replace(/€|\$|eur/g, '');

  const dotsCount = (numStr.match(/\./g) || []).length;
  const commasCount = (numStr.match(/,/g) || []).length;

  if (dotsCount > 1) {
    numStr = numStr.replace(/\./g, '');
  } else if (commasCount > 1) {
    numStr = numStr.replace(/,/g, '');
  } else if (dotsCount === 1 && commasCount === 1) {
    const dotIdx = numStr.indexOf('.');
    const commaIdx = numStr.indexOf(',');
    if (dotIdx < commaIdx) {
      numStr = numStr.replace(/\./g, '').replace(',', '.');
    } else {
      numStr = numStr.replace(/,/g, '');
    }
  } else if (commasCount === 1 && dotsCount === 0) {
    const afterComma = numStr.split(',')[1];
    if (afterComma && afterComma.length === 3 && multiplier === 1) {
      numStr = numStr.replace(',', '');
    } else {
      numStr = numStr.replace(',', '.');
    }
  }

  const parsed = parseFloat(numStr);
  if (isNaN(parsed) || !isFinite(parsed) || parsed < 0) return 0;
  return Math.round(parsed * multiplier);
}

function formatDecimals(n: number): string {
  if (n >= 100) return Math.floor(n).toString();
  if (n >= 10) return n % 1 === 0 ? n.toFixed(0) : n.toFixed(1);
  return n % 1 === 0 ? n.toFixed(0) : (Math.round(n * 100) / 100).toString();
}

export function formatEntityMoney(val: number): string {
  if (!isFinite(val) || isNaN(val) || val <= 0) return '$0';
  if (val >= 1e18) {
    const q = val / 1e18;
    return `$${formatDecimals(q)} Qi`;
  }
  if (val >= 1e15) {
    const qa = val / 1e15;
    return `$${formatDecimals(qa)} Qa`;
  }
  if (val >= 1e12) {
    const t = val / 1e12;
    return `$${formatDecimals(t)} T`;
  }
  if (val >= 1e9) {
    const b = val / 1e9;
    return `$${formatDecimals(b)} B`;
  }
  if (val >= 1e6) {
    const m = val / 1e6;
    return `$${formatDecimals(m)} M`;
  }
  if (val >= 1e3) {
    const k = val / 1e3;
    return `$${formatDecimals(k)} K`;
  }
  return `$${Math.floor(val)}`;
}

export function formatSimplifiedMoney(val: number, includeCurrency = true): string {
  if (!isFinite(val) || isNaN(val) || val <= 0) {
    return includeCurrency ? '0 €' : '0';
  }
  const curr = includeCurrency ? ' €' : '';

  // Quintillones (10^18)
  if (val >= 1e18) {
    const q = val / 1e18;
    const num = formatDecimals(q);
    const unit = q === 1 ? 'Quintillón' : 'Quintillones';
    return `${num} ${unit}${curr}`;
  }
  // Cuatrillones (10^15)
  if (val >= 1e15) {
    const qa = val / 1e15;
    const num = formatDecimals(qa);
    const unit = qa === 1 ? 'Cuatrillón' : 'Cuatrillones';
    return `${num} ${unit}${curr}`;
  }
  // Trillones (10^12)
  if (val >= 1e12) {
    const t = val / 1e12;
    const num = formatDecimals(t);
    const unit = t === 1 ? 'Trillón' : 'Trillones';
    return `${num} ${unit}${curr}`;
  }
  // Billones / Mil Millones (10^9)
  if (val >= 1e9) {
    const b = val / 1e9;
    const num = formatDecimals(b);
    const unit = b === 1 ? 'Billón' : 'Billones';
    return `${num} ${unit}${curr}`;
  }
  // Millones (10^6)
  if (val >= 1e6) {
    const m = val / 1e6;
    const num = formatDecimals(m);
    const unit = m === 1 ? 'Millón' : 'Millones';
    return `${num} ${unit}${curr}`;
  }
  // Miles (10^3)
  if (val >= 1e3) {
    const k = val / 1e3;
    const num = formatDecimals(k);
    return `${num} Mil${curr}`;
  }

  return `${Math.floor(val).toLocaleString('es-ES')}${curr}`;
}

export function getMoneyTierLabel(val: number): string | null {
  if (!isFinite(val) || isNaN(val) || val < 1e3) return null;
  if (val >= 1e18) return 'QUINTILLONES';
  if (val >= 1e15) return 'CUATRILLONES';
  if (val >= 1e12) return 'TRILLONES';
  if (val >= 1e9) return 'BILLONES';
  if (val >= 1e6) return 'MILLONES';
  return 'MILES';
}

export const BRAINROT_TYPES: Record<BrainrotType, BrainrotData> = {
  coconut: {
    id: 'coconut',
    name: 'Coconut',
    rarity: 'Común',
    price: 50,
    incomePerSec: 5,
    color: 0x603813,
    speechText: '🥥 Coco Loco!',
  },
  noobinini_pizzanini: {
    id: 'noobinini_pizzanini',
    name: 'noobinini pizzanini',
    rarity: 'Común',
    price: 30,
    incomePerSec: 1,
    color: 0xfacc15,
    speechText: '🍕 noobinini pizzanini!',
  },
  tim_chesse: {
    id: 'tim_chesse',
    name: 'Tim chesse',
    rarity: 'Común',
    price: 45,
    incomePerSec: 3,
    color: 0x111827,
    speechText: '🐭 Tim chesse con traje y corbata!',
  },
  fluriflura: {
    id: 'fluriflura',
    name: 'Fluriflura',
    rarity: 'Común',
    price: 85,
    incomePerSec: 7,
    color: 0x06b6d4,
    speechText: '🐧 Fluriflura con gafas amarillas!',
  },
  talpa_di_fero: {
    id: 'talpa_di_fero',
    name: 'Talpa Di Fero',
    rarity: 'Común',
    price: 110,
    incomePerSec: 9,
    color: 0xb45309,
    speechText: '🦔 Talpa Di Fero Steampunk!',
  },
  svinina_bombardino: {
    id: 'svinina_bombardino',
    name: 'Svinina Bombardino',
    rarity: 'Común',
    price: 130,
    incomePerSec: 10,
    color: 0xf472b6,
    speechText: '🐷💣 Svinina Bombardino!',
  },
  liri_liri_larila: {
    id: 'liri_liri_larila',
    name: 'Lirilì Larilà',
    rarity: 'Común',
    price: 80,
    incomePerSec: 2,
    color: 0x65a30d,
    speechText: '🐘 Lirilì Larilà sandalia!',
  },
  pipi_kiw: {
    id: 'pipi_kiw',
    name: 'Pipi Kiw',
    rarity: 'Raro',
    price: 200,
    incomePerSec: 5,
    color: 0xa3e635,
    speechText: '🥝 Pipi Kiw Kiwi Power!',
  },
  boneca_ambalabu: {
    id: 'boneca_ambalabu',
    name: 'Boneca Ambalabu',
    rarity: 'Raro',
    price: 185,
    incomePerSec: 6,
    color: 0x4ade80,
    speechText: '🐸🏎️ Boneca Ambalabu!',
  },
  six_seven: {
    id: 'six_seven',
    name: '67',
    rarity: 'Secret',
    price: 120,
    incomePerSec: 3,
    color: 0x38bdf8,
    speechText: 'Six Seveeeen!',
  },
  capuchino_asasino: {
    id: 'capuchino_asasino',
    name: 'Capuchino Asasino',
    rarity: 'Épico',
    price: 1500,
    incomePerSec: 35,
    color: 0xa855f7,
    speechText: '🥷 Capuchino Asasino Katana!',
  },
  ballerina_capuchina: {
    id: 'ballerina_capuchina',
    name: 'Ballerina Capuchina',
    rarity: 'Legendario',
    price: 8000,
    incomePerSec: 120,
    color: 0xf59e0b,
    speechText: '🩰 Ballerina Capuchina Pirouette!',
  },
  mastodontico_telepidione: {
    id: 'mastodontico_telepidione',
    name: 'Mastodontico Telepiedone',
    rarity: 'Brainrot God',
    price: 12000,
    incomePerSec: 160,
    color: 0xc084fc,
    speechText: '📺🦶 Mastodontico Telepiedone!',
  },
  agarrini_la_palini: {
    id: 'agarrini_la_palini',
    name: 'Agarrini La Palini',
    rarity: 'Brainrot God',
    price: 10000,
    incomePerSec: 140,
    color: 0xe879f9,
    speechText: '⛏️ Agarrini la Palini!',
  },
  le_abrancinni_patatas: {
    id: 'le_abrancinni_patatas',
    name: 'Le Abrancinni Come Patatas',
    rarity: 'Modded',
    price: 18000,
    incomePerSec: 220,
    color: 0xf43f5e,
    speechText: '🍟 Le abrancinni qe il come patatas fritinis!',
  },
  la_esok_sekolah: {
    id: 'la_esok_sekolah',
    name: 'La Esok Sekolah',
    rarity: 'Secret',
    price: 8500,
    incomePerSec: 110,
    color: 0xf472b6,
    speechText: '🏫🎒 ¡Colegio Esok Secreto!',
  },
  fishini_mechinini: {
    id: 'fishini_mechinini',
    name: 'Fishini Mechinini',
    rarity: 'Eternal',
    price: 35000,
    incomePerSec: 350,
    color: 0x4ade80,
    speechText: '⚡ Fishini Mech Power!',
  },
  lucky_block: {
    id: 'lucky_block',
    name: 'Lucky Block',
    rarity: 'Mythic',
    price: 350,
    incomePerSec: 1200,
    color: 0xef4444,
    speechText: '❓ Lucky Block!',
  },
  cocofanto_elefanto: {
    id: 'cocofanto_elefanto',
    name: 'Cocofanto Elefanto',
    rarity: 'Brainrot God',
    price: 600,
    incomePerSec: 15,
    color: 0x8b5cf6,
    speechText: '🐘 Cocofanto Elefanto!',
  },
  tralalero_tralala: {
    id: 'tralalero_tralala',
    name: 'Tralalero Tralala',
    rarity: 'Brainrot God',
    price: 900,
    incomePerSec: 25,
    color: 0x38bdf8,
    speechText: '🦈 Tralalero Tralala!',
  },
  la_vaca_saturno: {
    id: 'la_vaca_saturno',
    name: 'La Vacca Saturno Saturnita',
    rarity: 'Secret',
    price: 1500,
    incomePerSec: 45,
    color: 0xf59e0b,
    speechText: '🪐 La Vacca Saturno Saturnita!',
  },
  tirilikalika_tirilikalika: {
    id: 'tirilikalika_tirilikalika',
    name: 'tirilikalika tirilikalika',
    rarity: 'Mythic',
    price: 42500000,
    incomePerSec: 1400,
    color: 0xfacc15,
    speechText: '🐔❄️ ¡Tirilikalika Tirilikalika!',
  },
  rhino_tosterino: {
    id: 'rhino_tosterino',
    name: 'rhino tosterino',
    rarity: 'Mythic',
    price: 2150,
    incomePerSec: 1250,
    color: 0x94a3b8,
    speechText: '🦏🍞 ¡Rhino Tosterino!',
  },
  frigo_camelo: {
    id: 'frigo_camelo',
    name: 'frigo camelo',
    rarity: 'Mythic',
    price: 2000,
    incomePerSec: 1200,
    color: 0xf8fafc,
    speechText: '🐪🧊 ¡Frigo Camelo!',
  },
  antonioo: {
    id: 'antonioo',
    name: 'antonioo',
    rarity: 'Mythic',
    price: 125000000,
    incomePerSec: 1800,
    color: 0x166534,
    speechText: '👔👓 ¡Antonioooo!',
  },
  garbagzilla: {
    id: 'garbagzilla',
    name: 'Garbagzilla',
    rarity: 'Eternal',
    price: 200000000000,
    incomePerSec: 100000000,
    color: 0x16a34a,
    speechText: '🚛🤖 ¡Garbagzilla Transformed!',
  },
  lucky_block_mythic: {
    id: 'lucky_block_mythic',
    name: 'Lucky Block Mítico',
    rarity: 'Mythic',
    price: 5000000,
    incomePerSec: 1500,
    color: 0xea580c,
    speechText: '🔥❓ ¡Lucky Block Mítico!',
  },
  lucky_block_secret: {
    id: 'lucky_block_secret',
    name: 'Lucky Block Secreto',
    rarity: 'Secret',
    price: 25000000,
    incomePerSec: 2500,
    color: 0x7c3aed,
    speechText: '🌌❓ ¡Lucky Block Secreto!',
  },
  lucky_block_eternal: {
    id: 'lucky_block_eternal',
    name: 'Lucky Block Eternal',
    rarity: 'Eternal',
    price: 200000000000,
    incomePerSec: 100000000,
    color: 0x0891b2,
    speechText: '⚡❓ ¡Lucky Block Eternal (000.000.001%)!',
  },
  lucky_block_admin: {
    id: 'lucky_block_admin',
    name: 'Lucky Block ADMIN',
    rarity: 'Brainrot God',
    price: 500000000000000,
    incomePerSec: 5000000000,
    color: 0xdc2626,
    speechText: '👑❓ ¡Lucky Block ADMIN!',
  },
  gigalitraktros_spidodobos: {
    id: 'gigalitraktros_spidodobos',
    name: 'Gigalitraktos Spidorobos',
    rarity: 'Eternal',
    price: 120000000000,
    incomePerSec: 170000000,
    color: 0x9333ea,
    speechText: '🚜🗿 ¡Gigalitraktos Spidorobos!',
  },
  canneloni_dragoni: {
    id: 'canneloni_dragoni',
    name: 'Cannelloni Dragoni',
    rarity: 'GOAT',
    price: 500000000000, // 500B € (Most exclusive & expensive brainrot in the game!)
    incomePerSec: 500000000, // $500M/s (Highest income in the game!)
    color: 0xfacc15,
    speechText: '🐉🔥 ¡Cannelloni Dragoni!',
  },
  sunculus_ferris: {
    id: 'sunculus_ferris',
    name: 'Sunculus Ferris',
    rarity: 'Eternal',
    price: 55100000000, // $55.1B as in user's image.png
    incomePerSec: 95000000, // $95M/s as in user's image.png
    color: 0xfde047,
    speechText: '☀️🎡 ¡Sunculus Ferris!',
  },
  diggoblock: {
    id: 'diggoblock',
    name: 'DiggoBlock',
    rarity: 'Eternal',
    price: 140000000000, // $140B as in user's Image 2
    incomePerSec: 87000000, // $87M/s as requested!
    color: 0xfacc15,
    speechText: '🏗️🦾 ¡DiggoBlock Eternal!',
  },
  tractoro_dinosauro: {
    id: 'tractoro_dinosauro',
    name: 'Tractoro Dinosauro',
    rarity: 'Secret',
    price: 14500000000, // $14.5B as in user's Image 1
    incomePerSec: 46000000, // $46M/s as requested!
    color: 0xfef08a,
    speechText: '🦖🚜 ¡Tractoro Dinosauro!',
  },
  la_superior_combinacion: {
    id: 'la_superior_combinacion',
    name: 'La Superior Combinacion',
    rarity: 'Eternal',
    price: 30000000000, // $30B as in user's reference image!
    incomePerSec: 1100000000, // $1.1B/s as in user's reference image!
    color: 0xd9381e,
    speechText: '👑⚡ ¡La Superior Combinacion!',
  },
  job_job_job_sahur: {
    id: 'job_job_job_sahur',
    name: 'Job Job Job Sahur',
    rarity: 'Brainrot God',
    price: 150000000, // $150M
    incomePerSec: 880000, // $880K/s as requested!
    color: 0xf8fafc,
    speechText: '📄✍️ ¡Job Job Job Sahur!',
  },
  orcalero_orcala: {
    id: 'orcalero_orcala',
    name: 'Orcalero Orcala',
    rarity: 'Secret',
    price: 350000000, // $350M
    incomePerSec: 1200000, // $1.2M/s as requested!
    color: 0x1d4ed8,
    speechText: '🐋👟 ¡Orcalero Orcalà!',
  },
  tiramisubmarini: {
    id: 'tiramisubmarini',
    name: 'Tiramisubmarini',
    rarity: 'Eternal',
    price: 90000000000, // $90B
    incomePerSec: 90000000, // $90M/s as requested!
    color: 0x78350f,
    speechText: '🍰🚢 ¡Tiramisubmarini!',
  },
  bearini_guardini: {
    id: 'bearini_guardini',
    name: 'Bearini Guardini Plamirinni',
    rarity: 'Eternal',
    price: 85000000000, // $85B
    incomePerSec: 85000000, // $85M/s as requested!
    color: 0x16a34a,
    speechText: '🐻🌴 ¡Bearini Guardini Plamirinni!',
  },
  hot_hotspot: {
    id: 'hot_hotspot',
    name: 'Pot Hotspot',
    rarity: 'Secret',
    price: 600000000, // $600M as in user's reference Image 1!
    incomePerSec: 2500000, // $2.5M/s as in user's reference Image 1!
    color: 0x38bdf8,
    speechText: '📱🚫 ¡Pot Hotspot! ¡Sin señal!',
  },
  los_gigalitraktros: {
    id: 'los_gigalitraktros',
    name: 'Los Gigalitraktros',
    rarity: 'Eternal',
    price: 15000000000, // $15B as in user's reference image!
    incomePerSec: 200000000, // $200M/s as requested ("generan 200m/s")!
    color: 0xfacc15,
    speechText: '🍼🚜🗿 ¡Los Gigalitraktros Eternal!',
  },
  los_tractoritos: {
    id: 'los_tractoritos',
    name: 'Los Tractoritos',
    rarity: 'Eternal',
    price: 18000000000, // $18B
    incomePerSec: 160000000, // $160M/s
    color: 0xfef08a,
    speechText: '🦖🦖🦖🚜 ¡Los 3 Tractoritos Enanos!',
  },
  jetzilla: {
    id: 'jetzilla',
    name: 'Jetzilla',
    rarity: 'Eternal',
    price: 19000000000, // $19B
    incomePerSec: 165000000, // Exact $165M/s as in user attachment!
    color: 0x4d7c0f,
    speechText: '✈️🤖 ¡Jetzilla Eternal Transformer! $165M/s',
  },
  el_toro_pistoloro: {
    id: 'el_toro_pistoloro',
    name: 'El Toro Pistoloro',
    rarity: 'Absolute',
    price: 1100000000000, // $1.1T as in user's reference image!
    incomePerSec: 250000000, // $250M/s as requested!
    color: 0x22c55e, // Vibrant Absolute Green
    speechText: '🤠🐂 ¡El Toro Pistoloro Absolute! $250M/s',
  },
  wreckzilla: {
    id: 'wreckzilla',
    name: 'Wreckzilla',
    rarity: 'Eternal',
    price: 22000000000, // $22B
    incomePerSec: 177000000, // $177M/s as requested!
    color: 0xfacc15, // Equipment Yellow
    speechText: '🏗️💣 ¡Wreckzilla Eternal Demoledor! $177M/s',
  },
  vulkarion: {
    id: 'vulkarion',
    name: 'Vulkarion',
    rarity: 'Eternal',
    price: 25000000000, // $25B
    incomePerSec: 200000000, // $200M/s as requested!
    color: 0xdc2626, // Volcanic Red
    speechText: '🐉🔥 ¡Vulkarion Dragón Tricéfalo! $200M/s',
  },
  strawberry_elephant: {
    id: 'strawberry_elephant',
    name: 'Strawberry Elephant',
    rarity: 'Secret',
    price: 50000000000, // $50B as shown in user's reference image!
    incomePerSec: 250000000, // Exact $250M/s as requested!
    color: 0xf43f5e, // Strawberry Pink-Red
    speechText: '🍓🐘 ¡Strawberry Elephant Secret! $250M/s',
  },
  la_grande_combinacion: {
    id: 'la_grande_combinacion',
    name: 'La Grande Combinacion',
    rarity: 'Secret',
    price: 600000000, // $600M
    incomePerSec: 2500000, // Exact $2.5M/s as requested!
    color: 0x9333ea, // Vibrant Secret Purple
    speechText: '👑⚡ ¡La Grande Combinación! $2.5M/s',
  },
  il_chancle_di_mama: {
    id: 'il_chancle_di_mama',
    name: 'Il chancle di mama',
    rarity: 'Brainrot God',
    price: 10000000, // 10M
    incomePerSec: 1000000, // Exact 1M/s as requested!
    color: 0xf43f5e,
    speechText: '🩴👀 ¡Il chancle di mama!',
  },
  las_vacas_saturno_saturnitas: {
    id: 'las_vacas_saturno_saturnitas',
    name: 'Las Vacas Saturno Saturnitas',
    rarity: 'Brainrot God',
    price: 9000000, // 9M
    incomePerSec: 900000, // Exact 900k/s as requested!
    color: 0x38bdf8,
    speechText: '🪐🐄 ¡Las Vacas Saturno Saturnitas!',
  },
  blabla_car: {
    id: 'blabla_car',
    name: 'Blabla Car',
    rarity: 'Eternal',
    price: 15000000, // 15M
    incomePerSec: 1500000, // Exact 1.5M/s as requested!
    color: 0x0284c7,
    speechText: '🚗🗣️ ¡BLA BLA!',
  },
  la_correa_di_papa: {
    id: 'la_correa_di_papa',
    name: 'La Correa di Papa',
    rarity: 'Brainrot God',
    price: 12000000,
    incomePerSec: 1200000,
    color: 0x78350f,
    speechText: '🩴😡 ¡La Correa di Papa!',
  },
  rodelo_dona: {
    id: 'rodelo_dona',
    name: 'Rodelo Dona',
    rarity: 'Brainrot God',
    price: 11000000,
    incomePerSec: 1100000,
    color: 0xec4899,
    speechText: '🍩✨ ¡Rodelo Dona!',
  },
  el_castigo_combinacion: {
    id: 'el_castigo_combinacion',
    name: 'El Castigo Combinación',
    rarity: 'Secret',
    price: 750000000,
    incomePerSec: 3500000,
    color: 0x9333ea,
    speechText: '🩴⚡ ¡El Castigo Combinación!',
  },
  toc_toc_sahur: {
    id: 'toc_toc_sahur',
    name: 'Toc Toc Sahur',
    rarity: 'Brainrot God',
    price: 13000000,
    incomePerSec: 1300000,
    color: 0xd97706,
    speechText: '🚪🚪 ¡Toc Toc Sahur!',
  },
  din_gori_gorgoni: {
    id: 'din_gori_gorgoni',
    name: 'Din Gori Gorgoni',
    rarity: 'Eternal',
    price: 1000000000, // 1B€
    incomePerSec: 95000000, // 95M/s
    color: 0x4b5320,
    speechText: '🪖💥 ¡Din Gori Gorgoni! $95M/s',
  },
  timer_octopusi: {
    id: 'timer_octopusi',
    name: 'Timer Octopusi',
    rarity: 'Absolute',
    price: 1200000000000, // $1.2T
    incomePerSec: 255000000, // Exact $255M/s
    color: 0x22c55e,
    speechText: '🐙⏰ ¡Timer Octopusi Absolute! $255M/s',
  },
  super_cannone: {
    id: 'super_cannone',
    name: 'Super Cannone',
    rarity: 'Eternal',
    price: 35000000000, // $35B
    incomePerSec: 215000000, // Exact $215M/s
    color: 0xdc2626,
    speechText: '💣🔥 ¡SUPER CANNONE Eternal! $215M/s',
  },
};

export class BrainrotEntity {
  public entityId: string = `${Date.now()}_${Math.random().toString(36).substring(2, 9)}`;
  public group: THREE.Group;
  public data: BrainrotData;
  public position: THREE.Vector3;
  public isCollected: boolean = false;
  public type: BrainrotType;

  public modelGroup: THREE.Group;
  public nametagSprite!: THREE.Sprite;
  public selectionRingMesh!: THREE.Mesh;
  public mutation?: BrainrotMutation;
  private nametagCanvas?: HTMLCanvasElement;
  private nametagTexture?: THREE.CanvasTexture;
  private animTime: number = Math.random() * 10;
  private walkSpeed: number = 5.2;

  public isWalkingToBase: boolean = false;
  public walkingTargetBaseId: string = '';
  public walkingTargetOwnerName: string = '';
  public lastStealTime: number = 0;
  public isContestedByPlayer: boolean = true;
  public battleRedirectCount: number = 0;
  private targetWaypoints: THREE.Vector3[] = [];
  private currentWaypointIndex: number = 0;
  private onArrivedAtBase?: () => void;

  // Specific animation nodes for custom entities
  private modelNodes?: BrainrotModelNodes;

  // Specific animation parts for 67
  private leftArmGroup?: THREE.Group;
  private rightArmGroup?: THREE.Group;
  private leftLegMesh?: THREE.Mesh;
  private rightLegMesh?: THREE.Mesh;
  private number6Group?: THREE.Group;
  private number7Group?: THREE.Group;
  private eyePupil6?: THREE.Mesh;
  private eyePupil7?: THREE.Mesh;

  // Specific animation parts for Coconut
  private coconutBodyMesh?: THREE.Mesh;
  private coconutLeavesGroup?: THREE.Group;
  private coconutLeftEyePupil?: THREE.Mesh;
  private coconutRightEyePupil?: THREE.Mesh;

  // Specific animation parts for Fishini Mechinini (Eternal Mech Suit)
  private mechTorsoGroup?: THREE.Group;
  private mechLeftArmGroup?: THREE.Group;
  private mechRightArmGroup?: THREE.Group;
  private mechLeftLegGroup?: THREE.Group;
  private mechRightLegGroup?: THREE.Group;
  private mechSparksGroup?: THREE.Group;
  private pilotHeadMesh?: THREE.Mesh;

  constructor(
    type: BrainrotType = 'coconut',
    spawnPosition: THREE.Vector3 = new THREE.Vector3(0, 0.4, -160),
    entityId?: string
  ) {
    if (entityId) {
      this.entityId = entityId;
    }
    this.type = type;
    this.data = { ...BRAINROT_TYPES[type] };
    this.position = spawnPosition.clone();
    this.group = new THREE.Group();
    this.group.position.copy(this.position);

    // Scale model up so it is life-sized (as tall as the player, ~7.0 units tall!)
    this.modelGroup = new THREE.Group();
    this.modelGroup.scale.set(2.2, 2.2, 2.2);
    this.group.add(this.modelGroup);

    if (type === 'lucky_block') {
      this.modelNodes = buildLuckyBlockModel('default');
      this.modelGroup.add(this.modelNodes.mainGroup);
    } else if (type === 'lucky_block_mythic') {
      this.modelNodes = buildLuckyBlockModel('mythic');
      this.modelGroup.add(this.modelNodes.mainGroup);
    } else if (type === 'lucky_block_secret') {
      this.modelNodes = buildLuckyBlockModel('secret');
      this.modelGroup.add(this.modelNodes.mainGroup);
    } else if (type === 'lucky_block_eternal') {
      this.modelNodes = buildLuckyBlockModel('eternal');
      this.modelGroup.add(this.modelNodes.mainGroup);
    } else if (type === 'lucky_block_admin') {
      this.modelNodes = buildLuckyBlockModel('admin');
      this.modelGroup.add(this.modelNodes.mainGroup);
    } else if (type === 'gigalitraktros_spidodobos') {
      this.modelNodes = buildGigalitraktrosSpidodobosModel();
      this.modelGroup.add(this.modelNodes.mainGroup);
    } else if (type === 'canneloni_dragoni') {
      this.modelNodes = buildCanneloniDragoniModel();
      this.modelGroup.add(this.modelNodes.mainGroup);
    } else if (type === 'sunculus_ferris') {
      this.modelNodes = buildSunculusFerrisModel();
      this.modelGroup.add(this.modelNodes.mainGroup);
    } else if (type === 'diggoblock') {
      this.modelNodes = buildDiggoBlockModel();
      this.modelGroup.add(this.modelNodes.mainGroup);
    } else if (type === 'tractoro_dinosauro') {
      this.modelNodes = buildTractoroDinosauroModel();
      this.modelGroup.add(this.modelNodes.mainGroup);
    } else if (type === 'la_superior_combinacion') {
      this.modelNodes = buildLaSuperiorCombinacionModel();
      this.modelGroup.add(this.modelNodes.mainGroup);
    } else if (type === 'job_job_job_sahur') {
      this.modelNodes = buildJobJobJobSahurModel();
      this.modelGroup.add(this.modelNodes.mainGroup);
    } else if (type === 'orcalero_orcala') {
      this.modelNodes = buildOrcaleroOrcalaModel();
      this.modelGroup.add(this.modelNodes.mainGroup);
    } else if (type === 'tiramisubmarini') {
      this.modelNodes = buildTiramisubmariniModel();
      this.modelGroup.add(this.modelNodes.mainGroup);
    } else if (type === 'bearini_guardini') {
      this.modelNodes = buildBeariniGuardiniModel();
      this.modelGroup.add(this.modelNodes.mainGroup);
    } else if (type === 'hot_hotspot') {
      this.modelNodes = buildHotHotspotModel();
      this.modelGroup.add(this.modelNodes.mainGroup);
    } else if (type === 'los_gigalitraktros') {
      this.modelNodes = buildLosGigalitraktrosModel();
      this.modelGroup.add(this.modelNodes.mainGroup);
    } else if (type === 'los_tractoritos') {
      this.modelNodes = buildLosTractoritosModel();
      this.modelGroup.add(this.modelNodes.mainGroup);
    } else if (type === 'tim_chesse') {
      this.modelNodes = buildTimChesseModel();
      this.modelGroup.add(this.modelNodes.mainGroup);
    } else if (type === 'noobinini_pizzanini') {
      this.modelNodes = buildNoobininiPizzaniniModel();
      this.modelGroup.add(this.modelNodes.mainGroup);
    } else if (type === 'fluriflura') {
      this.modelNodes = buildFlurifluraModel();
      this.modelGroup.add(this.modelNodes.mainGroup);
    } else if (type === 'talpa_di_fero') {
      this.modelNodes = buildTalpaDiFeroModel();
      this.modelGroup.add(this.modelNodes.mainGroup);
    } else if (type === 'svinina_bombardino') {
      this.modelNodes = buildSvininaBombardinoModel();
      this.modelGroup.add(this.modelNodes.mainGroup);
    } else if (type === 'liri_liri_larila') {
      this.modelNodes = buildLiriliLarilaModel();
      this.modelGroup.add(this.modelNodes.mainGroup);
    } else if (type === 'pipi_kiw') {
      this.modelNodes = buildPipiKiwModel();
      this.modelGroup.add(this.modelNodes.mainGroup);
    } else if (type === 'boneca_ambalabu') {
      this.modelNodes = buildBonecaAmbalabuModel();
      this.modelGroup.add(this.modelNodes.mainGroup);
    } else if (type === 'capuchino_asasino') {
      this.modelNodes = buildCapuchinoAssassinoModel();
      this.modelGroup.add(this.modelNodes.mainGroup);
    } else if (type === 'ballerina_capuchina') {
      this.modelNodes = buildBallerinaCapuchinaModel();
      this.modelGroup.add(this.modelNodes.mainGroup);
    } else if (type === 'mastodontico_telepidione') {
      this.modelNodes = buildMastodonticoTelepiedoneModel();
      this.modelGroup.add(this.modelNodes.mainGroup);
    } else if (type === 'agarrini_la_palini') {
      this.modelNodes = buildAgarriniLaPaliniModel();
      this.modelGroup.add(this.modelNodes.mainGroup);
    } else if (type === 'le_abrancinni_patatas') {
      this.modelNodes = buildLeAbrancinniPatatasModel();
      this.modelGroup.add(this.modelNodes.mainGroup);
    } else if (type === 'la_esok_sekolah') {
      this.modelNodes = buildLaEsokSekolahModel();
      this.modelGroup.add(this.modelNodes.mainGroup);
    } else if (type === 'tralalero_tralala') {
      this.modelNodes = buildTralaleroTralalaModel();
      this.modelGroup.add(this.modelNodes.mainGroup);
    } else if (type === 'cocofanto_elefanto') {
      this.modelNodes = buildCocofantoElefantoModel();
      this.modelGroup.add(this.modelNodes.mainGroup);
    } else if (type === 'la_vaca_saturno') {
      this.modelNodes = buildLaVacaSaturnoModel();
      this.modelGroup.add(this.modelNodes.mainGroup);
    } else if (type === 'tirilikalika_tirilikalika') {
      this.modelNodes = buildTirilikalikaModel();
      this.modelGroup.add(this.modelNodes.mainGroup);
    } else if (type === 'rhino_tosterino') {
      this.modelNodes = buildRhinoTosterinoModel();
      this.modelGroup.add(this.modelNodes.mainGroup);
    } else if (type === 'frigo_camelo') {
      this.modelNodes = buildFrigoCameloModel();
      this.modelGroup.add(this.modelNodes.mainGroup);
    } else if (type === 'antonioo') {
      this.modelNodes = buildAntoniooModel();
      this.modelGroup.add(this.modelNodes.mainGroup);
    } else if (type === 'garbagzilla') {
      this.modelNodes = buildGarbagzillaModel(false);
      this.modelGroup.add(this.modelNodes.mainGroup);
    } else if (type === 'jetzilla') {
      this.modelNodes = buildJetzillaModel(false);
      this.modelGroup.add(this.modelNodes.mainGroup);
    } else if (type === 'el_toro_pistoloro') {
      this.modelNodes = buildElToroPistoloroModel(false);
      this.modelGroup.add(this.modelNodes.mainGroup);
    } else if (type === 'wreckzilla') {
      // Colossal proportions on conveyor: wide as DiggoBlock, imposing and giant!
      this.modelGroup.scale.set(2.2, 2.2, 2.2);
      this.modelNodes = buildWreckzillaModel(false);
      this.modelGroup.add(this.modelNodes.mainGroup);
    } else if (type === 'vulkarion') {
      // Towering Volcanic Titan Dragon: height matches DiggoBlock!
      this.modelGroup.scale.set(2.2, 2.2, 2.2);
      this.modelNodes = buildVulkarionModel(false);
      this.modelGroup.add(this.modelNodes.mainGroup);
    } else if (type === 'strawberry_elephant') {
      // Strawberry Elephant: Voxel Red Strawberry textured Elephant with leaf calyx crown!
      this.modelGroup.scale.set(2.2, 2.2, 2.2);
      this.modelNodes = buildStrawberryElephantModel(false);
      this.modelGroup.add(this.modelNodes.mainGroup);
    } else if (type === 'la_grande_combinacion') {
      // La Grande Combinacion: Grand Secret Fusion Titan!
      this.modelGroup.scale.set(2.2, 2.2, 2.2);
      this.modelNodes = buildLaGrandeCombinacionModel(false);
      this.modelGroup.add(this.modelNodes.mainGroup);
    } else if (type === 'il_chancle_di_mama') {
      this.modelNodes = buildIlChancleDiMamaModel();
      this.modelGroup.add(this.modelNodes.mainGroup);
    } else if (type === 'las_vacas_saturno_saturnitas') {
      this.modelNodes = buildLasVacasSaturnoSaturnitasModel();
      this.modelGroup.add(this.modelNodes.mainGroup);
    } else if (type === 'blabla_car') {
      this.modelNodes = buildBlablaCarModel(false);
      this.modelGroup.add(this.modelNodes.mainGroup);
    } else if (type === 'la_correa_di_papa') {
      this.modelNodes = buildLaCorreaDiPapaModel(false);
      this.modelGroup.add(this.modelNodes.mainGroup);
    } else if (type === 'rodelo_dona') {
      this.modelNodes = buildRodeloDonaModel(false);
      this.modelGroup.add(this.modelNodes.mainGroup);
    } else if (type === 'el_castigo_combinacion') {
      this.modelNodes = buildElCastigoCombinacionModel(false);
      this.modelGroup.add(this.modelNodes.mainGroup);
    } else if (type === 'toc_toc_sahur') {
      this.modelNodes = buildTocTocSahurModel(false);
      this.modelGroup.add(this.modelNodes.mainGroup);
    } else if (type === 'din_gori_gorgoni') {
      this.modelNodes = buildDinGoriGorgoniModel(false);
      this.modelGroup.add(this.modelNodes.mainGroup);
    } else if (type === 'timer_octopusi') {
      this.modelNodes = buildTimerOctopusiModel(false);
      this.modelGroup.add(this.modelNodes.mainGroup);
    } else if (type === 'super_cannone') {
      this.modelNodes = buildSuperCannoneModel(false);
      this.modelGroup.add(this.modelNodes.mainGroup);
    } else if (type === 'six_seven') {
      this.createSixSevenModel();
    } else if (type === 'fishini_mechinini') {
      this.createFishiniMechininiModel();
    } else {
      this.createCoconutModel();
    }

    // Circular ground ring
    const ringGeo = new THREE.RingGeometry(1.8, 2.15, 32);
    ringGeo.rotateX(-Math.PI / 2);
    let ringColor = 0x22c55e;
    if (type === 'tim_chesse') ringColor = 0x334155;
    if (type === 'noobinini_pizzanini') ringColor = 0xfacc15;
    if (type === 'fluriflura') ringColor = 0x06b6d4;
    if (type === 'talpa_di_fero') ringColor = 0xb45309;
    if (type === 'svinina_bombardino') ringColor = 0xf472b6;
    if (type === 'liri_liri_larila') ringColor = 0x65a30d;
    if (type === 'pipi_kiw') ringColor = 0x38bdf8;
    if (type === 'boneca_ambalabu') ringColor = 0x4ade80;
    if (type === 'six_seven') ringColor = 0x38bdf8;
    if (type === 'capuchino_asasino') ringColor = 0xa855f7;
    if (type === 'ballerina_capuchina') ringColor = 0xf59e0b;
    if (type === 'mastodontico_telepidione') ringColor = 0xd946ef;
    if (type === 'agarrini_la_palini') ringColor = 0xd946ef;
    if (type === 'le_abrancinni_patatas') ringColor = 0xf43f5e;
    if (type === 'la_esok_sekolah') ringColor = 0xf472b6;
    if (type === 'fishini_mechinini') ringColor = 0xef4444;
    if (type === 'lucky_block') ringColor = 0xef4444;
    if (type === 'lucky_block_mythic') ringColor = 0xea580c;
    if (type === 'lucky_block_secret') ringColor = 0x7c3aed;
    if (type === 'lucky_block_eternal') ringColor = 0x0891b2;
    if (type === 'lucky_block_admin') ringColor = 0xdc2626;
    if (type === 'gigalitraktros_spidodobos') ringColor = 0x9333ea;
    if (type === 'tralalero_tralala') ringColor = 0x0ea5e9;
    if (type === 'cocofanto_elefanto') ringColor = 0xa855f7;
    if (type === 'la_vaca_saturno') ringColor = 0xfacc15;
    if (type === 'jetzilla') ringColor = 0xef4444;
    if (type === 'el_toro_pistoloro') ringColor = 0x22c55e;
    if (type === 'wreckzilla') ringColor = 0xfacc15;
    if (type === 'vulkarion') ringColor = 0xef4444;
    if (type === 'strawberry_elephant') ringColor = 0xf43f5e;
    if (type === 'la_grande_combinacion') ringColor = 0x9333ea;
    if (type === 'il_chancle_di_mama') ringColor = 0xf43f5e;
    if (type === 'las_vacas_saturno_saturnitas') ringColor = 0x38bdf8;
    if (type === 'blabla_car') ringColor = 0x0284c7;
    if (type === 'la_correa_di_papa') ringColor = 0x78350f;
    if (type === 'rodelo_dona') ringColor = 0xec4899;
    if (type === 'el_castigo_combinacion') ringColor = 0x9333ea;
    if (type === 'toc_toc_sahur') ringColor = 0xd97706;
    if (type === 'din_gori_gorgoni') ringColor = 0x4b5320;
    if (type === 'timer_octopusi') ringColor = 0x22c55e;
    if (type === 'super_cannone') ringColor = 0xdc2626;

    const ringMat = new THREE.MeshBasicMaterial({
      color: ringColor,
      transparent: true,
      opacity: 0.8,
      side: THREE.DoubleSide,
    });
    this.selectionRingMesh = new THREE.Mesh(ringGeo, ringMat);
    this.selectionRingMesh.position.y = 0.05;
    this.group.add(this.selectionRingMesh);

    this.createNametag();
  }

  public startWalkingToBase(
    waypoints: THREE.Vector3[],
    onArrived: () => void,
    ownerName: string = 'TU BASE',
    baseId: string = '',
    ownedByPlayer: boolean = true
  ) {
    this.isWalkingToBase = true;
    this.targetWaypoints = waypoints;
    this.currentWaypointIndex = 0;
    this.onArrivedAtBase = onArrived;
    this.walkingTargetOwnerName = ownerName;
    this.walkingTargetBaseId = baseId;
    this.lastStealTime = performance.now();
    this.isContestedByPlayer = ownedByPlayer;
    this.battleRedirectCount++;
    // User request: "que la velocidad de los brainrots,vengan a la base pero normal... osea como la velocidad de la cinta"
    this.walkSpeed = 5.2; // Exact same normal speed as the conveyor belt (5.2)!
    if (this.nametagSprite) {
      this.nametagSprite.visible = true;
      this.updateNametag();
    }
    if (this.selectionRingMesh) {
      this.selectionRingMesh.visible = true;
      if (this.selectionRingMesh.material instanceof THREE.MeshBasicMaterial) {
        this.selectionRingMesh.material.color.setHex(ownedByPlayer ? 0x22c55e : 0xef4444);
      }
    }
  }

  // ==========================================
  // MODEL: 67 (Six Seven - Blue Voxel conjoined numbers with eyes, arms, legs & shoes)
  // ==========================================
  private createSixSevenModel() {
    const cyanMat = new THREE.MeshLambertMaterial({ color: 0x38bdf8 }); // Light blue pixel body
    const darkCyanMat = new THREE.MeshLambertMaterial({ color: 0x0284c7 }); // Dark blue accent
    const whiteMat = new THREE.MeshLambertMaterial({ color: 0xffffff });
    const blackMat = new THREE.MeshLambertMaterial({ color: 0x0f172a });
    const shoeMat = new THREE.MeshLambertMaterial({ color: 0xe2e8f0 });
    const soleMat = new THREE.MeshLambertMaterial({ color: 0xffffff });

    // Center pivot of body is at y = 1.6
    const bodyCenterY = 1.6;

    // 1. Number "6" Group (Left side)
    this.number6Group = new THREE.Group();
    this.number6Group.position.set(-0.85, bodyCenterY, 0);

    // Voxel blocks forming the '6'
    // 6 - bottom loop:
    const loopBottom = new THREE.Mesh(new THREE.BoxGeometry(1.4, 0.35, 0.5), cyanMat);
    loopBottom.position.set(0, -0.6, 0);
    this.number6Group.add(loopBottom);

    const loopLeft = new THREE.Mesh(new THREE.BoxGeometry(0.38, 1.1, 0.5), cyanMat);
    loopLeft.position.set(-0.55, 0, 0);
    this.number6Group.add(loopLeft);

    const loopRight = new THREE.Mesh(new THREE.BoxGeometry(0.38, 0.7, 0.5), cyanMat);
    loopRight.position.set(0.55, -0.25, 0);
    this.number6Group.add(loopRight);

    const loopMiddle = new THREE.Mesh(new THREE.BoxGeometry(1.4, 0.35, 0.5), cyanMat);
    loopMiddle.position.set(0, 0.1, 0);
    this.number6Group.add(loopMiddle);

    // 6 - top curve / arch:
    const stemTop = new THREE.Mesh(new THREE.BoxGeometry(0.38, 0.7, 0.5), cyanMat);
    stemTop.position.set(-0.55, 0.6, 0);
    this.number6Group.add(stemTop);

    const stemBar = new THREE.Mesh(new THREE.BoxGeometry(1.0, 0.35, 0.5), cyanMat);
    stemBar.position.set(-0.15, 0.9, 0);
    this.number6Group.add(stemBar);

    // Big expressive cartoon eye on the top of the '6'
    const eye6White = new THREE.Mesh(new THREE.SphereGeometry(0.35, 14, 14), whiteMat);
    eye6White.scale.set(1, 1.25, 0.45);
    eye6White.position.set(-0.1, 0.5, 0.32);
    this.number6Group.add(eye6White);

    const eye6Pupil = new THREE.Mesh(new THREE.SphereGeometry(0.18, 12, 12), blackMat);
    eye6Pupil.scale.set(1, 1.2, 0.45);
    eye6Pupil.position.set(-0.06, 0.5, 0.45);
    this.number6Group.add(eye6Pupil);

    const eye6Gleam = new THREE.Mesh(new THREE.SphereGeometry(0.06, 8, 8), whiteMat);
    eye6Gleam.position.set(-0.01, 0.58, 0.52);
    this.number6Group.add(eye6Gleam);

    this.modelGroup.add(this.number6Group);

    // 2. Number "7" Group (Right side, conjoined to the 6)
    this.number7Group = new THREE.Group();
    this.number7Group.position.set(0.85, bodyCenterY, 0);

    // 7 - top horizontal bar
    const topBar7 = new THREE.Mesh(new THREE.BoxGeometry(1.45, 0.38, 0.5), cyanMat);
    topBar7.position.set(0.1, 0.9, 0);
    this.number7Group.add(topBar7);

    // 7 - stem dropping down with angle
    const stem7 = new THREE.Mesh(new THREE.BoxGeometry(0.42, 1.5, 0.5), cyanMat);
    stem7.position.set(-0.05, 0.05, 0);
    stem7.rotation.z = -0.22;
    this.number7Group.add(stem7);

    // Conjunction connector between 6 and 7
    const bridge = new THREE.Mesh(new THREE.BoxGeometry(0.6, 0.35, 0.45), darkCyanMat);
    bridge.position.set(-0.55, 0.1, 0);
    this.number7Group.add(bridge);

    // Big expressive cartoon eye on top of the '7'
    const eye7White = new THREE.Mesh(new THREE.SphereGeometry(0.35, 14, 14), whiteMat);
    eye7White.scale.set(1, 1.25, 0.45);
    eye7White.position.set(0.3, 0.65, 0.32);
    this.number7Group.add(eye7White);

    const eye7Pupil = new THREE.Mesh(new THREE.SphereGeometry(0.18, 12, 12), blackMat);
    eye7Pupil.scale.set(1, 1.2, 0.45);
    eye7Pupil.position.set(0.32, 0.65, 0.45);
    this.number7Group.add(eye7Pupil);

    const eye7Gleam = new THREE.Mesh(new THREE.SphereGeometry(0.06, 8, 8), whiteMat);
    eye7Gleam.position.set(0.38, 0.73, 0.52);
    this.number7Group.add(eye7Gleam);

    this.modelGroup.add(this.number7Group);

    // 3. Right Arm (Raised in the iconic gesturing pose from the image!)
    this.rightArmGroup = new THREE.Group();
    this.rightArmGroup.position.set(1.65, bodyCenterY + 0.3, 0);

    // Upper arm
    const rUpper = new THREE.Mesh(new THREE.BoxGeometry(0.32, 0.8, 0.32), cyanMat);
    rUpper.position.set(0.15, -0.3, 0);
    rUpper.rotation.z = -0.4;
    this.rightArmGroup.add(rUpper);

    // Dark cuff
    const rCuff = new THREE.Mesh(new THREE.BoxGeometry(0.36, 0.18, 0.36), darkCyanMat);
    rCuff.position.set(0.35, -0.65, 0);
    this.rightArmGroup.add(rCuff);

    // Big white Roblox cartoon hand with open fingers gesturing "Six Seven!"
    const rHandGroup = new THREE.Group();
    rHandGroup.position.set(0.5, -0.85, 0.15);

    const rPalm = new THREE.Mesh(new THREE.BoxGeometry(0.48, 0.4, 0.22), whiteMat);
    rHandGroup.add(rPalm);

    // Fingers
    for (let f = 0; f < 3; f++) {
      const finger = new THREE.Mesh(new THREE.BoxGeometry(0.12, 0.28, 0.18), whiteMat);
      finger.position.set(-0.14 + f * 0.14, 0.28, 0);
      rHandGroup.add(finger);
    }
    const rThumb = new THREE.Mesh(new THREE.BoxGeometry(0.18, 0.18, 0.18), whiteMat);
    rThumb.position.set(-0.3, 0, 0);
    rHandGroup.add(rThumb);

    this.rightArmGroup.add(rHandGroup);
    this.modelGroup.add(this.rightArmGroup);

    // 4. Left Arm (Angled down and out)
    this.leftArmGroup = new THREE.Group();
    this.leftArmGroup.position.set(-1.65, bodyCenterY + 0.3, 0);

    const lUpper = new THREE.Mesh(new THREE.BoxGeometry(0.32, 0.8, 0.32), cyanMat);
    lUpper.position.set(-0.15, -0.3, 0);
    lUpper.rotation.z = 0.4;
    this.leftArmGroup.add(lUpper);

    const lCuff = new THREE.Mesh(new THREE.BoxGeometry(0.36, 0.18, 0.36), darkCyanMat);
    lCuff.position.set(-0.35, -0.65, 0);
    this.leftArmGroup.add(lCuff);

    const lHandGroup = new THREE.Group();
    lHandGroup.position.set(-0.5, -0.85, 0.15);

    const lPalm = new THREE.Mesh(new THREE.BoxGeometry(0.48, 0.4, 0.22), whiteMat);
    lHandGroup.add(lPalm);

    for (let f = 0; f < 3; f++) {
      const finger = new THREE.Mesh(new THREE.BoxGeometry(0.12, 0.28, 0.18), whiteMat);
      finger.position.set(-0.14 + f * 0.14, -0.28, 0);
      lHandGroup.add(finger);
    }
    this.leftArmGroup.add(lHandGroup);
    this.modelGroup.add(this.leftArmGroup);

    // 5. Legs & Chunky Sneakers
    // Left Leg
    const legGeo = new THREE.BoxGeometry(0.38, 1.0, 0.38);
    this.leftLegMesh = new THREE.Mesh(legGeo, cyanMat);
    this.leftLegMesh.position.set(-0.65, 0.5, 0);
    this.modelGroup.add(this.leftLegMesh);

    // Dark blue knee band
    const kneeLeft = new THREE.Mesh(new THREE.BoxGeometry(0.42, 0.22, 0.42), darkCyanMat);
    kneeLeft.position.set(-0.65, 0.55, 0);
    this.modelGroup.add(kneeLeft);

    // Left Shoe
    const shoeL = new THREE.Mesh(new THREE.BoxGeometry(0.55, 0.32, 0.8), shoeMat);
    shoeL.position.set(-0.65, 0.16, 0.15);
    this.modelGroup.add(shoeL);
    const soleL = new THREE.Mesh(new THREE.BoxGeometry(0.58, 0.1, 0.84), soleMat);
    soleL.position.set(-0.65, 0.05, 0.15);
    this.modelGroup.add(soleL);

    // Right Leg
    this.rightLegMesh = new THREE.Mesh(legGeo, cyanMat);
    this.rightLegMesh.position.set(0.65, 0.5, 0);
    this.modelGroup.add(this.rightLegMesh);

    // Dark blue knee band
    const kneeRight = new THREE.Mesh(new THREE.BoxGeometry(0.42, 0.22, 0.42), darkCyanMat);
    kneeRight.position.set(0.65, 0.55, 0);
    this.modelGroup.add(kneeRight);

    // Right Shoe
    const shoeR = new THREE.Mesh(new THREE.BoxGeometry(0.55, 0.32, 0.8), shoeMat);
    shoeR.position.set(0.65, 0.16, 0.15);
    this.modelGroup.add(shoeR);
    const soleR = new THREE.Mesh(new THREE.BoxGeometry(0.58, 0.1, 0.84), soleMat);
    soleR.position.set(0.65, 0.05, 0.15);
    this.modelGroup.add(soleR);

    // Light glowing base ring (cyan)
    const ringGeo = new THREE.RingGeometry(1.3, 1.6, 24);
    ringGeo.rotateX(-Math.PI / 2);
    const ringMat = new THREE.MeshBasicMaterial({
      color: 0x38bdf8,
      transparent: true,
      opacity: 0.8,
      side: THREE.DoubleSide,
    });
    const ring = new THREE.Mesh(ringGeo, ringMat);
    ring.position.y = 0.04;
    this.group.add(ring);
  }

  // ==========================================
  // MODEL: Coconut
  // ==========================================
  private createCoconutModel() {
    const bodyGeo = new THREE.SphereGeometry(1.35, 20, 20);
    bodyGeo.scale(1, 1.15, 1);

    const coconutMat = new THREE.MeshLambertMaterial({
      color: 0x603813,
    });

    this.coconutBodyMesh = new THREE.Mesh(bodyGeo, coconutMat);
    this.coconutBodyMesh.position.y = 1.35;
    this.coconutBodyMesh.castShadow = true;
    this.coconutBodyMesh.receiveShadow = true;
    this.modelGroup.add(this.coconutBodyMesh);

    // Indentations
    const eyeIndentMat = new THREE.MeshLambertMaterial({ color: 0x2b1505 });
    const indentGeo = new THREE.CylinderGeometry(0.14, 0.14, 0.12, 12);
    indentGeo.rotateX(Math.PI / 2);

    const ind1 = new THREE.Mesh(indentGeo, eyeIndentMat);
    ind1.position.set(-0.35, 2.1, 1.15);
    this.modelGroup.add(ind1);

    const ind2 = new THREE.Mesh(indentGeo, eyeIndentMat);
    ind2.position.set(0.35, 2.1, 1.15);
    this.modelGroup.add(ind2);

    const ind3 = new THREE.Mesh(indentGeo, eyeIndentMat);
    ind3.position.set(0, 2.4, 1.05);
    this.modelGroup.add(ind3);

    // Eyes
    const eyeWhiteGeo = new THREE.SphereGeometry(0.3, 14, 14);
    eyeWhiteGeo.scale(1, 1.25, 0.4);
    const eyeWhiteMat = new THREE.MeshLambertMaterial({ color: 0xffffff });

    const pupilGeo = new THREE.SphereGeometry(0.16, 12, 12);
    pupilGeo.scale(1, 1.2, 0.4);
    const pupilMat = new THREE.MeshLambertMaterial({ color: 0x0f172a });

    const leftEye = new THREE.Mesh(eyeWhiteGeo, eyeWhiteMat);
    leftEye.position.set(-0.45, 1.45, 1.25);
    this.modelGroup.add(leftEye);

    const leftPupil = new THREE.Mesh(pupilGeo, pupilMat);
    leftPupil.position.set(-0.42, 1.45, 1.37);
    this.modelGroup.add(leftPupil);

    const rightEye = new THREE.Mesh(eyeWhiteGeo, eyeWhiteMat);
    rightEye.position.set(0.45, 1.45, 1.25);
    this.modelGroup.add(rightEye);

    const rightPupil = new THREE.Mesh(pupilGeo, pupilMat);
    rightPupil.position.set(0.42, 1.45, 1.37);
    this.modelGroup.add(rightPupil);

    // Smirk
    const mouthGeo = new THREE.TorusGeometry(0.28, 0.08, 8, 16, Math.PI);
    const mouthMat = new THREE.MeshLambertMaterial({ color: 0x3f1d0b });
    const mouth = new THREE.Mesh(mouthGeo, mouthMat);
    mouth.position.set(0.06, 1.0, 1.3);
    mouth.rotation.x = 0.2;
    mouth.rotation.z = Math.PI + 0.15;
    this.modelGroup.add(mouth);

    // Leaves
    this.coconutLeavesGroup = new THREE.Group();
    this.coconutLeavesGroup.position.set(0, 2.7, 0);

    const leafMat = new THREE.MeshLambertMaterial({
      color: 0x22c55e,
      side: THREE.DoubleSide,
    });

    const leafGeo = new THREE.ConeGeometry(0.32, 1.5, 5);
    leafGeo.rotateX(Math.PI / 2);

    for (let i = 0; i < 4; i++) {
      const leaf = new THREE.Mesh(leafGeo, leafMat);
      const angle = (i * Math.PI) / 2;
      leaf.rotation.y = angle;
      leaf.rotation.x = 0.45;
      leaf.position.set(Math.sin(angle) * 0.35, 0.2, Math.cos(angle) * 0.35);
      this.coconutLeavesGroup.add(leaf);
    }
    this.modelGroup.add(this.coconutLeavesGroup);

    // Feet
    const legGeo = new THREE.BoxGeometry(0.5, 0.5, 0.7);
    const legMat = new THREE.MeshLambertMaterial({ color: 0x451a03 });

    const leftLeg = new THREE.Mesh(legGeo, legMat);
    leftLeg.position.set(-0.55, 0.25, 0);
    this.modelGroup.add(leftLeg);

    const rightLeg = new THREE.Mesh(legGeo, legMat);
    rightLeg.position.set(0.55, 0.25, 0);
    this.modelGroup.add(rightLeg);

    // Ring
    const ringGeo = new THREE.RingGeometry(1.2, 1.45, 24);
    ringGeo.rotateX(-Math.PI / 2);
    const ringMat = new THREE.MeshBasicMaterial({
      color: 0x22c55e,
      transparent: true,
      opacity: 0.75,
      side: THREE.DoubleSide,
    });
    const ring = new THREE.Mesh(ringGeo, ringMat);
    ring.position.y = 0.04;
    this.group.add(ring);
  }

  // ==========================================
  // NAMETAG & FLOATING STATS (Matches image.png)
  // Transparent background, thick black outline, stacked typography
  // ==========================================
  private createNametag() {
    this.nametagCanvas = document.createElement('canvas');
    this.nametagCanvas.width = 512;
    this.nametagCanvas.height = 300;
    this.nametagTexture = new THREE.CanvasTexture(this.nametagCanvas);
    this.nametagTexture.minFilter = THREE.LinearFilter;

    const spriteMat = new THREE.SpriteMaterial({
      map: this.nametagTexture,
      transparent: true,
      depthTest: false,
    });

    this.nametagSprite = new THREE.Sprite(spriteMat);
    // Scaled to match life-size model
    this.nametagSprite.scale.set(4.8, 2.8, 1);
    this.nametagSprite.position.set(0, 7.6, 0);
    this.group.add(this.nametagSprite);

    this.updateNametag();
  }

  public updateNametag() {
    if (!this.nametagCanvas || !this.nametagTexture) return;
    const ctx = this.nametagCanvas.getContext('2d');
    if (!ctx) return;

    ctx.clearRect(0, 0, 512, 300);

    let rarityColor = '#22c55e'; // Común (Emerald)
    if (this.data.rarity === 'Raro') rarityColor = '#38bdf8'; // Raro (Sky Blue)
    else if (this.data.rarity === 'Épico') rarityColor = '#a855f7'; // Épico (Purple)
    else if (this.data.rarity === 'Legendario') rarityColor = '#f59e0b'; // Legendario (Gold)
    else if (this.data.rarity === 'Brainrot God') rarityColor = '#ec4899'; // Brainrot God (Fuchsia/Pink)
    else if (this.data.rarity === 'Modded') rarityColor = '#f43f5e'; // Modded (Neon Red/Rose)
    else if (this.data.rarity === 'Eternal') rarityColor = '#ef4444'; // Eternal
    else if (this.data.rarity === 'Absolute') rarityColor = '#22c55e'; // Absolute (Vibrant Green)
    else if (this.data.rarity === 'Mythic') rarityColor = '#ef4444';
    else if (this.data.rarity === 'Secret') rarityColor = '#fbbf24';
    else if (this.data.rarity === 'GOAT') rarityColor = '#0284c7'; // Electric Cyan / Royal Blue GOAT tier!

    const drawOutlinedText = (
      text: string,
      y: number,
      fillColor: string,
      font: string,
      strokeWidth: number = 10
    ) => {
      ctx.font = font;
      ctx.textAlign = 'center';
      ctx.textBaseline = 'middle';
      ctx.lineJoin = 'round';
      ctx.miterLimit = 2;

      // Dark shadow outline for maximum readability
      ctx.strokeStyle = '#000000';
      ctx.lineWidth = strokeWidth;
      ctx.strokeText(text, 256, y);

      ctx.fillStyle = fillColor;
      ctx.fillText(text, 256, y);
    };

    // User requirement:
    // "Ola normal. (+ 5% de generacion) encima del nombre del brainrot,aparece un emoji de ola azul."
    // "Ola zombie ( + 7.4 de generacion) es de color verde. Aparece un emoji de zombie encima del brainrot"
    // "Ola galactica (+ 8.2 de generacion) es de el espacio."
    if (this.mutation) {
      // Draw emoji directly above name
      drawOutlinedText(this.mutation.emoji, 24, '#ffffff', '900 36px "Arial", sans-serif', 8);
      // Line 1: Large White Name with black outline
      drawOutlinedText(this.data.name.toUpperCase(), 64, '#ffffff', '900 40px "Arial Black", sans-serif', 11);
    } else {
      // Line 1: Large White Name with black outline
      drawOutlinedText(this.data.name.toUpperCase(), 45, '#ffffff', '900 44px "Arial Black", sans-serif', 12);
    }

    // Line 2: Rarity in stylized font
    const rarityLabel = this.type === 'fishini_mechinini' ? '⚡ ETERNAL' : this.data.rarity.toUpperCase();
    drawOutlinedText(rarityLabel, 114, rarityColor, 'italic 900 38px "Arial Black", sans-serif', 11);

    // Line 3: Income per second in bright neon cyan or lime
    const incomeStr = this.data.incomePerSec === 0 ? '0 /s' : `+${formatEntityMoney(this.data.incomePerSec)}/s`;
    drawOutlinedText(incomeStr, 175, '#38bdf8', '900 42px "Arial Black", sans-serif', 10);

    // Line 4: Price / Value OR Status when walking to base!
    if (this.isWalkingToBase) {
      const statusText = this.isContestedByPlayer
        ? `🏠 Hacia ${this.walkingTargetOwnerName}`
        : `⚔️ ¡RIVAL LO LLEVA! [E]`;
      const statusColor = this.isContestedByPlayer ? '#4ade80' : '#fb7185';
      drawOutlinedText(statusText, 242, statusColor, '900 34px "Arial Black", sans-serif', 10);
    } else {
      drawOutlinedText(formatEntityMoney(this.data.price), 242, '#84cc16', '900 46px "Arial Black", sans-serif', 11);
    }

    this.nametagTexture.needsUpdate = true;
  }

  public mutationEffectGroup?: THREE.Group;
  public cheeseEffectGroup?: THREE.Group;
  private tintedMaterials: (THREE.Material & { color: THREE.Color })[] = [];
  private originalMaterialColors: Map<THREE.Material, number> = new Map();

  public applyWaveMutation(waveType: WaveMutationType) {
    this.applyMutation(waveType);
  }

  public applyMutation(type: WaveMutationType) {
    // Record original colors once
    if (this.originalMaterialColors.size === 0) {
      this.modelGroup.traverse((child) => {
        if (child instanceof THREE.Mesh && child.material) {
          const mats = Array.isArray(child.material) ? child.material : [child.material];
          mats.forEach((m) => {
            if ('color' in m && m.color) {
              this.originalMaterialColors.set(m, m.color.getHex());
            }
          });
        }
      });
    }

    let boostPercent = 5.0;
    let emoji = '🌊';
    let mutationName = 'Ola Normal';
    let baseTintColor = 0x0284c7;

    if (type === 'cheese') {
      boostPercent = 0;
      emoji = '🧀';
      mutationName = 'Queso';
      baseTintColor = 0xfacc15; // Golden cheddar yellow
    } else if (type === 'zombie') {
      boostPercent = 7.4;
      emoji = '🧟';
      mutationName = 'Ola Zombie';
      baseTintColor = 0x22c55e;
    } else if (type === 'galactica') {
      boostPercent = 8.2;
      emoji = '🌌';
      mutationName = 'Ola Galáctica';
      baseTintColor = 0x9333ea;
    } else if (type === 'gold') {
      boostPercent = 15.0;
      emoji = '✨';
      mutationName = 'Dorado';
      baseTintColor = 0xfde047;
    } else if (type === 'rainbow') {
      boostPercent = 20.0;
      emoji = '🌈';
      mutationName = 'Arcoíris';
      baseTintColor = 0xec4899;
    } else if (type === 'frost') {
      boostPercent = 10.0;
      emoji = '❄️';
      mutationName = 'Congelado';
      baseTintColor = 0x38bdf8;
    } else if (type === 'magma') {
      boostPercent = 12.0;
      emoji = '🔥';
      mutationName = 'Magma';
      baseTintColor = 0xef4444;
    }

    this.mutation = {
      type,
      name: mutationName,
      emoji,
      boostPercent,
      label: mutationName,
      incomeMultiplier: boostPercent > 0 ? (1 + boostPercent / 100) : 1.0,
    };

    if (boostPercent > 0) {
      this.data.incomePerSec = Math.round(this.data.incomePerSec * (1 + boostPercent / 100));
    }
    this.data.mutation = this.mutation;

    // Collect tinted materials
    this.tintedMaterials = [];
    this.modelGroup.traverse((child) => {
      if (child instanceof THREE.Mesh && child.material) {
        const mats = Array.isArray(child.material) ? child.material : [child.material];
        mats.forEach((m) => {
          if ('color' in m && m.color) {
            this.tintedMaterials.push(m as THREE.Material & { color: THREE.Color });
            m.color.setHex(baseTintColor);
          }
        });
      }
    });

    // Build specific mutation aura effect
    this.attachMutationAura(type);
    this.updateNametag();
  }

  public attachMutationAura(type: WaveMutationType) {
    if (this.mutationEffectGroup) {
      this.modelGroup.remove(this.mutationEffectGroup);
      this.mutationEffectGroup = undefined;
    }
    if (this.cheeseEffectGroup) {
      this.modelGroup.remove(this.cheeseEffectGroup);
      this.cheeseEffectGroup = undefined;
    }

    const auraGroup = new THREE.Group();
    auraGroup.name = `MutationAura_${type}`;

    if (type === 'rainbow') {
      // 16 Orbiting Rainbow Prismatic Sparkles cycling colors
      const rainbowColors = [0xff0000, 0xff7700, 0xffff00, 0x00ff00, 0x00ffff, 0x0000ff, 0x8b00ff, 0xff1493];
      const sparkGeo = new THREE.BoxGeometry(0.2, 0.2, 0.2);
      for (let i = 0; i < 16; i++) {
        const cHex = rainbowColors[i % rainbowColors.length];
        const sparkMat = new THREE.MeshBasicMaterial({ color: cHex });
        const spark = new THREE.Mesh(sparkGeo, sparkMat);
        const a = (i / 16) * Math.PI * 2;
        const r = 1.75 + (i % 3) * 0.3;
        spark.position.set(Math.cos(a) * r, 0.6 + (i % 5) * 0.55, Math.sin(a) * r);
        spark.rotation.set(Math.random(), Math.random(), Math.random());
        auraGroup.add(spark);
      }
    } else if (type === 'magma') {
      // 14 Rising fiery embers (red, orange, yellow incandescent sparks)
      const emberGeo = new THREE.BoxGeometry(0.18, 0.18, 0.18);
      const emberColors = [0xef4444, 0xf97316, 0xfacc15, 0xffffff];
      for (let i = 0; i < 14; i++) {
        const col = emberColors[i % emberColors.length];
        const emberMat = new THREE.MeshBasicMaterial({ color: col });
        const ember = new THREE.Mesh(emberGeo, emberMat);
        const a = (i / 14) * Math.PI * 2;
        const r = 1.45 + (i % 3) * 0.35;
        ember.position.set(Math.cos(a) * r, 0.3 + (i % 6) * 0.45, Math.sin(a) * r);
        auraGroup.add(ember);
      }
    } else if (type === 'frost') {
      // 14 Icy snowflake & crystal shards
      const shardGeo = new THREE.OctahedronGeometry(0.16, 0);
      const shardMat = new THREE.MeshBasicMaterial({ color: 0xe0f2fe, transparent: true, opacity: 0.9 });
      for (let i = 0; i < 14; i++) {
        const shard = new THREE.Mesh(shardGeo, shardMat);
        const a = (i / 14) * Math.PI * 2;
        const r = 1.6 + (i % 3) * 0.3;
        shard.position.set(Math.cos(a) * r, 0.5 + (i % 5) * 0.5, Math.sin(a) * r);
        auraGroup.add(shard);
      }
    } else if (type === 'gold') {
      // 14 Radiant Golden Star Sparkles
      const starGeo = new THREE.BoxGeometry(0.22, 0.22, 0.08);
      const starMat = new THREE.MeshBasicMaterial({ color: 0xfef08a });
      for (let i = 0; i < 14; i++) {
        const star = new THREE.Mesh(starGeo, starMat);
        const a = (i / 14) * Math.PI * 2;
        const r = 1.65 + (i % 3) * 0.25;
        star.position.set(Math.cos(a) * r, 0.7 + (i % 4) * 0.6, Math.sin(a) * r);
        star.rotation.z = Math.PI / 4;
        auraGroup.add(star);
      }
    } else if (type === 'galactica') {
      // 16 Cosmic Nebula Stars (violet, magenta, cyan stardust)
      const starGeo = new THREE.BoxGeometry(0.18, 0.18, 0.18);
      const starColors = [0x9333ea, 0xd946ef, 0x06b6d4, 0x818cf8];
      for (let i = 0; i < 16; i++) {
        const starMat = new THREE.MeshBasicMaterial({ color: starColors[i % starColors.length] });
        const star = new THREE.Mesh(starGeo, starMat);
        const a = (i / 16) * Math.PI * 2;
        const r = 1.7 + (i % 4) * 0.3;
        star.position.set(Math.cos(a) * r, 0.5 + (i % 5) * 0.55, Math.sin(a) * r);
        auraGroup.add(star);
      }
    } else if (type === 'zombie') {
      // 12 Toxic radioactive green spores bubbling up
      const sporeGeo = new THREE.SphereGeometry(0.14, 8, 8);
      const sporeMat = new THREE.MeshBasicMaterial({ color: 0x4ade80 });
      for (let i = 0; i < 12; i++) {
        const spore = new THREE.Mesh(sporeGeo, sporeMat);
        const a = (i / 12) * Math.PI * 2;
        const r = 1.5 + (i % 3) * 0.35;
        spore.position.set(Math.cos(a) * r, 0.4 + (i % 4) * 0.6, Math.sin(a) * r);
        auraGroup.add(spore);
      }
    } else if (type === 'cheese') {
      // 12 Swiss cheese chunks with crater hole details
      const bitGeo = new THREE.BoxGeometry(0.22, 0.22, 0.22);
      const bitMat = new THREE.MeshLambertMaterial({ color: 0xf59e0b });
      const holeMat = new THREE.MeshBasicMaterial({ color: 0xb45309 });
      for (let i = 0; i < 12; i++) {
        const bitMesh = new THREE.Mesh(bitGeo, bitMat);
        const angle = (i / 12) * Math.PI * 2;
        const r = 1.65 + (i % 3) * 0.35;
        bitMesh.position.set(Math.cos(angle) * r, 0.9 + (i % 4) * 0.7, Math.sin(angle) * r);
        bitMesh.rotation.set(Math.random(), Math.random(), Math.random());
        auraGroup.add(bitMesh);

        const hole = new THREE.Mesh(new THREE.BoxGeometry(0.08, 0.08, 0.24), holeMat);
        hole.position.copy(bitMesh.position);
        auraGroup.add(hole);
      }
      this.cheeseEffectGroup = auraGroup;
    } else if (type === 'normal') {
      // Blue water splash drops
      const dropGeo = new THREE.BoxGeometry(0.16, 0.16, 0.16);
      const dropMat = new THREE.MeshBasicMaterial({ color: 0x38bdf8 });
      for (let i = 0; i < 12; i++) {
        const drop = new THREE.Mesh(dropGeo, dropMat);
        const a = (i / 12) * Math.PI * 2;
        drop.position.set(Math.cos(a) * 1.5, 0.6 + (i % 4) * 0.5, Math.sin(a) * 1.5);
        auraGroup.add(drop);
      }
    }

    this.mutationEffectGroup = auraGroup;
    this.modelGroup.add(auraGroup);
  }

  public updateMutationVisuals(delta: number) {
    if (!this.mutation) return;
    const type = this.mutation.type;
    const t = this.animTime;

    if (type === 'rainbow') {
      // Continuous smooth HSL rainbow cycling across entire character model!
      const hue = (t * 0.45) % 1.0;
      for (const m of this.tintedMaterials) {
        m.color.setHSL(hue, 1.0, 0.55);
      }
      if (this.mutationEffectGroup) {
        this.mutationEffectGroup.rotation.y += delta * 2.8;
      }
    } else if (type === 'magma') {
      // Fire ember pulse: red-orange to bright incandescent yellow
      const heat = (Math.sin(t * 5.0) + 1.0) * 0.5;
      for (const m of this.tintedMaterials) {
        m.color.setRGB(1.0, 0.12 + heat * 0.48, heat * 0.08);
      }
      if (this.mutationEffectGroup) {
        this.mutationEffectGroup.rotation.y += delta * 1.5;
        // Float embers upward
        for (const child of this.mutationEffectGroup.children) {
          child.position.y += delta * 0.75;
          if (child.position.y > 3.2) child.position.y = 0.3;
        }
      }
    } else if (type === 'frost') {
      // Frost shimmer: icy cyan to sparkling snow white
      const f = (Math.sin(t * 3.0) + 1.0) * 0.5;
      for (const m of this.tintedMaterials) {
        m.color.setRGB(0.22 + f * 0.68, 0.74 + f * 0.24, 0.98);
      }
      if (this.mutationEffectGroup) {
        this.mutationEffectGroup.rotation.y += delta * 1.2;
        // Flutter snowflakes downward
        for (const child of this.mutationEffectGroup.children) {
          child.position.y -= delta * 0.45;
          if (child.position.y < 0.2) child.position.y = 3.0;
        }
      }
    } else if (type === 'gold') {
      // Radiant gold gleam pulse
      const g = (Math.sin(t * 4.0) + 1.0) * 0.5;
      for (const m of this.tintedMaterials) {
        m.color.setRGB(0.96 + g * 0.04, 0.82 + g * 0.15, 0.18 + g * 0.2);
      }
      if (this.mutationEffectGroup) {
        this.mutationEffectGroup.rotation.y += delta * 2.2;
      }
    } else if (type === 'galactica') {
      // Cosmic nebula shift
      const neb = (0.72 + Math.sin(t * 1.4) * 0.12) % 1.0;
      for (const m of this.tintedMaterials) {
        m.color.setHSL(neb, 0.95, 0.55);
      }
      if (this.mutationEffectGroup) {
        this.mutationEffectGroup.rotation.y += delta * 1.8;
      }
    } else if (type === 'zombie') {
      // Radioactive toxic slime pulse
      const s = (Math.sin(t * 3.2) + 1.0) * 0.5;
      for (const m of this.tintedMaterials) {
        m.color.setRGB(0.12, 0.7 + s * 0.28, 0.18);
      }
      if (this.mutationEffectGroup) {
        this.mutationEffectGroup.rotation.y += delta * 1.4;
      }
    } else if (type === 'cheese') {
      for (const m of this.tintedMaterials) {
        m.color.setHex(0xfacc15);
      }
      if (this.mutationEffectGroup) {
        this.mutationEffectGroup.rotation.y += delta * 2.2;
      }
    }
  }

  public attachCheeseEffect() {
    this.attachMutationAura('cheese');
  }

  public removeMutation() {
    this.mutation = undefined;
    if (this.data.mutation) {
      delete this.data.mutation;
    }
    if (this.mutationEffectGroup) {
      this.modelGroup.remove(this.mutationEffectGroup);
      this.mutationEffectGroup = undefined;
    }
    if (this.cheeseEffectGroup) {
      this.modelGroup.remove(this.cheeseEffectGroup);
      this.cheeseEffectGroup = undefined;
    }
    // Restore original colors if saved
    if (this.originalMaterialColors.size > 0) {
      this.originalMaterialColors.forEach((colorHex, mat) => {
        if ('color' in mat && (mat as any).color) {
          (mat as any).color.setHex(colorHex);
        }
      });
    }
    this.tintedMaterials = [];
    this.updateNametag();
  }

  // ==========================================
  // MODEL: Fishini Mechinini (Eternal Mech Suit - Matching image.png)
  // Green/Purple Robotic Mech with Glass Dome Cockpit, Pilot & Golden Lightning
  // ==========================================
  private createFishiniMechininiModel() {
    const limeMat = new THREE.MeshLambertMaterial({ color: 0x4ade80 }); // Bright green mech plates
    const darkGreenMat = new THREE.MeshLambertMaterial({ color: 0x16a34a });
    const purpleMat = new THREE.MeshLambertMaterial({ color: 0xa855f7 }); // Purple joints and collars
    const deepPurpleMat = new THREE.MeshLambertMaterial({ color: 0x6b21a8 });
    const yellowMat = new THREE.MeshLambertMaterial({ color: 0xfacc15 }); // Yellow hands & boots
    const cyanMat = new THREE.MeshBasicMaterial({ color: 0x38bdf8 }); // Screen display
    const pilotSuitMat = new THREE.MeshLambertMaterial({ color: 0x2563eb }); // Blue pilot suit
    const skinMat = new THREE.MeshLambertMaterial({ color: 0xfde047 }); // Character face
    const blackMat = new THREE.MeshLambertMaterial({ color: 0x0f172a });
    const whiteMat = new THREE.MeshLambertMaterial({ color: 0xffffff });

    // Center pivot of Mech Torso
    this.mechTorsoGroup = new THREE.Group();
    this.mechTorsoGroup.position.set(0, 1.45, 0);

    // 1. Lower pelvis / hip joint
    const pelvis = new THREE.Mesh(new THREE.BoxGeometry(1.2, 0.45, 0.9), purpleMat);
    pelvis.position.set(0, -0.35, 0);
    this.mechTorsoGroup.add(pelvis);

    // 2. Main angular chest chassis (Lime green)
    const chestGeo = new THREE.BoxGeometry(1.7, 1.0, 1.25);
    const chest = new THREE.Mesh(chestGeo, limeMat);
    chest.position.set(0, 0.35, 0);
    this.mechTorsoGroup.add(chest);

    // Chest side armor wings (trapezoid effect)
    const wingL = new THREE.Mesh(new THREE.BoxGeometry(0.35, 0.8, 1.15), darkGreenMat);
    wingL.position.set(-0.95, 0.35, 0);
    this.mechTorsoGroup.add(wingL);
    const wingR = new THREE.Mesh(new THREE.BoxGeometry(0.35, 0.8, 1.15), darkGreenMat);
    wingR.position.set(0.95, 0.35, 0);
    this.mechTorsoGroup.add(wingR);

    // Chest cockpit screen / target reticle monitor (cyan square on chest like in image)
    const screenBorder = new THREE.Mesh(new THREE.BoxGeometry(0.7, 0.5, 0.08), deepPurpleMat);
    screenBorder.position.set(0, 0.35, 0.65);
    this.mechTorsoGroup.add(screenBorder);
    const screenInner = new THREE.Mesh(new THREE.PlaneGeometry(0.55, 0.38), cyanMat);
    screenInner.position.set(0, 0.35, 0.7);
    this.mechTorsoGroup.add(screenInner);

    // Purple collar rim around cockpit opening
    const collar = new THREE.Mesh(new THREE.BoxGeometry(1.5, 0.22, 1.2), purpleMat);
    collar.position.set(0, 0.9, 0);
    this.mechTorsoGroup.add(collar);

    // 3. Cockpit Glass Dome (Transparent canopy)
    const domeGeo = new THREE.SphereGeometry(0.85, 20, 16, 0, Math.PI * 2, 0, Math.PI * 0.7);
    const domeMat = new THREE.MeshLambertMaterial({
      color: 0xcffafe,
      transparent: true,
      opacity: 0.45,
      side: THREE.DoubleSide,
    });
    const glassDome = new THREE.Mesh(domeGeo, domeMat);
    glassDome.position.set(0, 0.9, 0);
    this.mechTorsoGroup.add(glassDome);

    // 4. Pilot inside the dome (Roblox humanoid pilot)
    const pilotGroup = new THREE.Group();
    pilotGroup.position.set(0, 0.75, 0);

    // Pilot torso (Blue suit)
    const pilotTorso = new THREE.Mesh(new THREE.BoxGeometry(0.48, 0.45, 0.28), pilotSuitMat);
    pilotTorso.position.set(0, 0.15, 0);
    pilotGroup.add(pilotTorso);

    // Pilot tie
    const tie = new THREE.Mesh(new THREE.BoxGeometry(0.08, 0.22, 0.04), blackMat);
    tie.position.set(0, 0.18, 0.15);
    pilotGroup.add(tie);

    // Pilot head
    this.pilotHeadMesh = new THREE.Mesh(new THREE.BoxGeometry(0.38, 0.38, 0.35), skinMat);
    this.pilotHeadMesh.position.set(0, 0.52, 0);
    pilotGroup.add(this.pilotHeadMesh);

    // Pilot eyes & face
    const eyeL = new THREE.Mesh(new THREE.BoxGeometry(0.09, 0.09, 0.04), whiteMat);
    eyeL.position.set(-0.1, 0.54, 0.18);
    pilotGroup.add(eyeL);
    const pupL = new THREE.Mesh(new THREE.BoxGeometry(0.04, 0.04, 0.05), blackMat);
    pupL.position.set(-0.1, 0.54, 0.19);
    pilotGroup.add(pupL);

    const eyeR = new THREE.Mesh(new THREE.BoxGeometry(0.09, 0.09, 0.04), whiteMat);
    eyeR.position.set(0.1, 0.54, 0.18);
    pilotGroup.add(eyeR);
    const pupR = new THREE.Mesh(new THREE.BoxGeometry(0.04, 0.04, 0.05), blackMat);
    pupR.position.set(0.1, 0.54, 0.19);
    pilotGroup.add(pupR);

    // Pilot mustache/mouth
    const mouth = new THREE.Mesh(new THREE.BoxGeometry(0.18, 0.05, 0.04), blackMat);
    mouth.position.set(0, 0.44, 0.18);
    pilotGroup.add(mouth);

    this.mechTorsoGroup.add(pilotGroup);
    this.modelGroup.add(this.mechTorsoGroup);

    // 5. Left Arm (Shoulder pauldron, purple joint, green forearm, yellow hand)
    this.mechLeftArmGroup = new THREE.Group();
    this.mechLeftArmGroup.position.set(-1.25, 1.85, 0);

    const pauldronL = new THREE.Mesh(new THREE.BoxGeometry(0.55, 0.45, 0.6), limeMat);
    this.mechLeftArmGroup.add(pauldronL);
    const bicepL = new THREE.Mesh(new THREE.BoxGeometry(0.32, 0.45, 0.32), purpleMat);
    bicepL.position.set(0, -0.35, 0);
    this.mechLeftArmGroup.add(bicepL);
    const forearmL = new THREE.Mesh(new THREE.BoxGeometry(0.42, 0.55, 0.42), limeMat);
    forearmL.position.set(0, -0.75, 0);
    this.mechLeftArmGroup.add(forearmL);
    const handL = new THREE.Mesh(new THREE.BoxGeometry(0.48, 0.35, 0.35), yellowMat);
    handL.position.set(0, -1.15, 0);
    this.mechLeftArmGroup.add(handL);
    this.modelGroup.add(this.mechLeftArmGroup);

    // 6. Right Arm (Mirror)
    this.mechRightArmGroup = new THREE.Group();
    this.mechRightArmGroup.position.set(1.25, 1.85, 0);

    const pauldronR = new THREE.Mesh(new THREE.BoxGeometry(0.55, 0.45, 0.6), limeMat);
    this.mechRightArmGroup.add(pauldronR);
    const bicepR = new THREE.Mesh(new THREE.BoxGeometry(0.32, 0.45, 0.32), purpleMat);
    bicepR.position.set(0, -0.35, 0);
    this.mechRightArmGroup.add(bicepR);
    const forearmR = new THREE.Mesh(new THREE.BoxGeometry(0.42, 0.55, 0.42), limeMat);
    forearmR.position.set(0, -0.75, 0);
    this.mechRightArmGroup.add(forearmR);
    const handR = new THREE.Mesh(new THREE.BoxGeometry(0.48, 0.35, 0.35), yellowMat);
    handR.position.set(0, -1.15, 0);
    this.mechRightArmGroup.add(handR);
    this.modelGroup.add(this.mechRightArmGroup);

    // 7. Left Leg (Green thigh, purple knee, green calf, yellow mechanical boot)
    this.mechLeftLegGroup = new THREE.Group();
    this.mechLeftLegGroup.position.set(-0.55, 1.1, 0);

    const thighL = new THREE.Mesh(new THREE.BoxGeometry(0.42, 0.45, 0.42), limeMat);
    thighL.position.set(0, -0.22, 0);
    this.mechLeftLegGroup.add(thighL);
    const kneeL = new THREE.Mesh(new THREE.BoxGeometry(0.46, 0.22, 0.46), purpleMat);
    kneeL.position.set(0, -0.5, 0);
    this.mechLeftLegGroup.add(kneeL);
    const calfL = new THREE.Mesh(new THREE.BoxGeometry(0.44, 0.45, 0.44), limeMat);
    calfL.position.set(0, -0.75, 0);
    this.mechLeftLegGroup.add(calfL);
    const bootL = new THREE.Mesh(new THREE.BoxGeometry(0.54, 0.32, 0.72), yellowMat);
    bootL.position.set(0, -1.05, 0.12);
    this.mechLeftLegGroup.add(bootL);
    this.modelGroup.add(this.mechLeftLegGroup);

    // 8. Right Leg (Mirror)
    this.mechRightLegGroup = new THREE.Group();
    this.mechRightLegGroup.position.set(0.55, 1.1, 0);

    const thighR = new THREE.Mesh(new THREE.BoxGeometry(0.42, 0.45, 0.42), limeMat);
    thighR.position.set(0, -0.22, 0);
    this.mechRightLegGroup.add(thighR);
    const kneeR = new THREE.Mesh(new THREE.BoxGeometry(0.46, 0.22, 0.46), purpleMat);
    kneeR.position.set(0, -0.5, 0);
    this.mechRightLegGroup.add(kneeR);
    const calfR = new THREE.Mesh(new THREE.BoxGeometry(0.44, 0.45, 0.44), limeMat);
    calfR.position.set(0, -0.75, 0);
    this.mechRightLegGroup.add(calfR);
    const bootR = new THREE.Mesh(new THREE.BoxGeometry(0.54, 0.32, 0.72), yellowMat);
    bootR.position.set(0, -1.05, 0.12);
    this.mechRightLegGroup.add(bootR);
    this.modelGroup.add(this.mechRightLegGroup);

    // 9. Floating Golden Lightning Sparks Group (Eternal Aura)
    this.mechSparksGroup = new THREE.Group();
    const sparkGeo = new THREE.BoxGeometry(0.1, 0.35, 0.08);
    const sparkMat = new THREE.MeshBasicMaterial({ color: 0xfde047 });
    for (let i = 0; i < 6; i++) {
      const sp = new THREE.Mesh(sparkGeo, sparkMat);
      const angle = (i / 6) * Math.PI * 2;
      sp.position.set(Math.cos(angle) * 1.4, 0.8 + (i % 3) * 0.5, Math.sin(angle) * 1.4);
      sp.rotation.z = (i % 2 === 0 ? 1 : -1) * 0.45;
      this.mechSparksGroup.add(sp);
    }
    this.modelGroup.add(this.mechSparksGroup);
  }

  // ==========================================
  // UPDATE TICK
  // ==========================================
  public update(delta: number): boolean {
    // CRITICAL BUG FIX: Allow entity to keep updating while walking to player's base!
    if (this.isCollected && !this.isWalkingToBase) return false;

    this.animTime += delta;

    // Real-time dynamic mutation visual effects & particles (rainbow cycling, magma pulse, frost sheen, etc.)
    this.updateMutationVisuals(delta);

    // Pulsing ground circle
    if (this.selectionRingMesh && !this.isWalkingToBase) {
      const ringPulse = 0.65 + Math.sin(this.animTime * 4) * 0.25;
      (this.selectionRingMesh.material as THREE.MeshBasicMaterial).opacity = ringPulse;
      const s = 1.0 + Math.sin(this.animTime * 3) * 0.05;
      this.selectionRingMesh.scale.set(s, s, s);
    }

    if (this.isWalkingToBase) {
      // ----------------------------------------------------
      // NAVIGATION: Walking towards TU BASE after purchase!
      // ----------------------------------------------------
      if (this.currentWaypointIndex < this.targetWaypoints.length) {
        const target = this.targetWaypoints[this.currentWaypointIndex];
        const dx = target.x - this.position.x;
        const dz = target.z - this.position.z;
        const dist = Math.hypot(dx, dz);

        // Smooth elevation up to pedestal
        this.position.y = THREE.MathUtils.lerp(this.position.y, target.y || 0.4, 5 * delta);

        if (dist > 0.8) {
          const dirX = dx / dist;
          const dirZ = dz / dist;
          this.position.x += dirX * this.walkSpeed * delta;
          this.position.z += dirZ * this.walkSpeed * delta;
          this.group.position.x = this.position.x;
          this.group.position.y = this.position.y;
          this.group.position.z = this.position.z;

          // Rotate smoothly towards movement direction
          const targetRot = Math.atan2(dirX, dirZ);
          let diff = targetRot - this.group.rotation.y;
          while (diff < -Math.PI) diff += Math.PI * 2;
          while (diff > Math.PI) diff -= Math.PI * 2;
          this.group.rotation.y += diff * 12 * delta;
        } else {
          // Reached current waypoint, go to next
          this.currentWaypointIndex++;
          if (this.currentWaypointIndex >= this.targetWaypoints.length) {
            // Arrived at pedestal!
            if (this.onArrivedAtBase) {
              this.onArrivedAtBase();
            }
            return false; // Done walking, pedestal takes over
          }
        }
      }
    } else {
      // Normal walk down the red road towards arena end
      this.position.z += this.walkSpeed * delta;
      this.group.position.z = this.position.z;
      this.group.rotation.y = 0;

      // Hide nametag and selection ring while inside entrance cave smoke (z < -166) or exit cave smoke (z >= 160)
      const inSmoke = this.position.z < -166 || this.position.z >= 160;
      if (this.nametagSprite) {
        this.nametagSprite.visible = !inSmoke;
      }
      if (this.selectionRingMesh) {
        this.selectionRingMesh.visible = !inSmoke;
      }

      // Despawn cleanly ONLY once deep inside the exit cave smoke (z > 176) completely hidden from sight
      if (this.position.z > 176) {
        return false;
      }
    }

    // ----------------------------------------------------
    // LIVELY HIGH-ENERGY ANIMATIONS!
    // ----------------------------------------------------
    const animRate = 6.8;

    const isAnyLuckyBlock =
      this.type === 'lucky_block' ||
      this.type === 'lucky_block_mythic' ||
      this.type === 'lucky_block_secret' ||
      this.type === 'lucky_block_eternal' ||
      this.type === 'lucky_block_admin';

    if (isAnyLuckyBlock) {
      // Lucky Block Hovering & Flapping Wings
      const bob = Math.sin(this.animTime * 3.5) * 0.18;
      this.group.position.y = this.position.y + bob;

      if (this.modelNodes?.wingL && this.modelNodes?.wingR) {
        const wingFlap = Math.sin(this.animTime * 12.0) * 0.45;
        this.modelNodes.wingL.rotation.z = -0.3 + wingFlap;
        this.modelNodes.wingR.rotation.z = 0.3 - wingFlap;
      }
      if (this.modelNodes?.auraParticles) {
        this.modelNodes.auraParticles.rotation.y += delta * 1.5;
      }
    } else if (this.type === 'gigalitraktros_spidodobos') {
      // User request: "haz que se mueva el cuerpo (tractor) temblando pero lo demas quieto. y a los ojos añade como luces amarillas."
      const t = this.animTime;

      // 1. Tractor chassis trembling (engine rumble vibration)
      if (this.modelNodes?.chassisGroup) {
        const trembleY = Math.sin(t * 38) * 0.016;
        const trembleX = Math.cos(t * 42) * 0.012;
        const trembleRotZ = Math.sin(t * 35) * 0.009;
        this.modelNodes.chassisGroup.position.y = 1.35 + trembleY;
        this.modelNodes.chassisGroup.position.x = trembleX;
        this.modelNodes.chassisGroup.rotation.z = trembleRotZ;
      }

      // 2. Yellow Eye Lights pulsing / blazing
      if (this.modelNodes?.yellowEyes) {
        const eyePulse = 1.0 + Math.sin(t * 12) * 0.18;
        this.modelNodes.yellowEyes.forEach((el) => {
          el.scale.set(eyePulse, eyePulse, eyePulse);
        });
      }

      // Giant Sigma head stays steady & imposing facing forward
      if (this.modelNodes?.head) {
        this.modelNodes.head.rotation.set(0, 0, 0);
      }

      // 3. Spider legs on the red strip ("la franja roja"): move/crawl actively!
      // User request: "la animacion de la franja roja... haz que se muevan las patas de araña. pero en la base no."
      if (this.modelNodes?.spiderLegs) {
        const legs = this.modelNodes.spiderLegs;
        for (let l = 0; l < legs.length; l++) {
          const isRight = l >= 4;
          const legIdx = l % 4;
          const phase = legIdx * 0.75 + (isRight ? Math.PI : 0);
          const crawlWave = Math.sin(t * 5.0 + phase);
          const stepLift = Math.max(0, Math.sin(t * 5.0 + phase)) * 0.22;
          legs[l].rotation.z = (isRight ? -0.15 : 0.15) + crawlWave * 0.15;
          legs[l].rotation.y = (isRight ? 0.25 : -0.25) + Math.cos(t * 5.0 + phase) * 0.18;
          legs[l].position.y = 1.35 + stepLift;
        }
      }
      if (this.modelNodes?.auraParticles) {
        this.modelNodes.auraParticles.rotation.y += delta * 1.8;
      }
    } else if (this.type === 'los_gigalitraktros') {
      // Trio of 3 Cute Baby Gigalitraktros crawling with 24 spider legs & bobbing baby heads with pacifiers!
      const t = this.animTime;
      const bounce = Math.abs(Math.sin(t * 5.5)) * 0.16;
      this.group.position.y = this.position.y + bounce;

      if (this.modelNodes?.yellowEyes) {
        this.modelNodes.yellowEyes.forEach((h, idx) => {
          h.rotation.z = Math.sin(t * 5.0 + idx * 1.2) * 0.08;
          h.rotation.x = Math.cos(t * 4.5 + idx) * 0.06;
        });
      }
      if (this.modelNodes?.spiderLegs) {
        const legs = this.modelNodes.spiderLegs;
        for (let l = 0; l < legs.length; l++) {
          const phase = (l % 4) * 0.8 + (l % 2 === 0 ? 0 : Math.PI);
          const stepLift = Math.max(0, Math.sin(t * 7.5 + phase)) * 0.18;
          legs[l].position.y = 1.05 + stepLift;
        }
      }
      if (this.modelNodes?.auraParticles) {
        this.modelNodes.auraParticles.rotation.y += delta * 2.2;
      }
    } else if (this.type === 'los_tractoritos') {
      // Trio of 3 miniature dwarf Tractoro Dinosauros rolling & roaring together!
      const t = this.animTime;
      const hop = Math.abs(Math.sin(t * 6.5)) * 0.2;
      this.group.position.y = this.position.y + hop;

      if (this.modelNodes?.yellowEyes) {
        this.modelNodes.yellowEyes.forEach((h, idx) => {
          h.rotation.x = Math.sin(t * 6.0 + idx * 1.1) * 0.14;
          h.rotation.z = Math.cos(t * 5.0 + idx) * 0.08;
        });
      }
      if (this.modelNodes?.spiderLegs) {
        for (const wheel of this.modelNodes.spiderLegs) {
          wheel.rotation.x += delta * 10.0;
        }
      }
      if (this.modelNodes?.auraParticles) {
        this.modelNodes.auraParticles.rotation.y += delta * 2.4;
      }
    } else if (this.type === 'canneloni_dragoni') {
      // User request: "en la cinta: esta volando, hacia delante... osea que estan volando continuamente y las alas se mueven"
      const t = this.animTime;
      const flyBob = Math.sin(t * 5.5) * 0.35;
      // Majestic flight hovering ~2.2m above the red conveyor
      this.group.position.y = this.position.y + 2.2 + flyBob;

      // Soaring forward tilt
      this.modelGroup.rotation.x = 0.16 + Math.sin(t * 5.5) * 0.06;

      // Vigorous continuous dragon wing flapping!
      if (this.modelNodes?.wingL && this.modelNodes?.wingR) {
        const flap = Math.sin(t * 8.5) * 0.58;
        this.modelNodes.wingL.rotation.z = flap;
        this.modelNodes.wingL.rotation.y = Math.cos(t * 8.5) * 0.22;
        this.modelNodes.wingR.rotation.z = -flap;
        this.modelNodes.wingR.rotation.y = -Math.cos(t * 8.5) * 0.22;
      }

      // Dragon tail swishing
      if (this.modelNodes?.tailFin) {
        this.modelNodes.tailFin.rotation.y = Math.sin(t * 4.0) * 0.32;
      }

      // Claws & arms flexed during flight
      if (this.modelNodes?.armL && this.modelNodes?.armR) {
        this.modelNodes.armL.rotation.x = 0.5 + Math.sin(t * 3.5) * 0.12;
        this.modelNodes.armR.rotation.x = 0.5 - Math.sin(t * 3.5) * 0.12;
      }

      // Fiery aura spinning
      if (this.modelNodes?.auraParticles) {
        this.modelNodes.auraParticles.rotation.y += delta * 2.2;
      }
    } else if (this.type === 'sunculus_ferris') {
      const t = this.animTime;
      const walkBob = Math.abs(Math.sin(t * 4.5)) * 0.22;
      this.group.position.y = this.position.y + walkBob;

      // Rotate giant Ferris Wheel Halo on back & counter-rotate gondolas so they hang upright!
      if (this.modelNodes?.propeller) {
        this.modelNodes.propeller.rotation.z += delta * 1.1;
        const wheelRot = this.modelNodes.propeller.rotation.z;
        if (this.modelNodes.spiderLegs) {
          for (const gondola of this.modelNodes.spiderLegs) {
            gondola.rotation.z = -wheelRot + Math.sin(t * 3.0) * 0.08;
          }
        }
      }

      // Colossus leg stride
      if (this.modelNodes?.legL && this.modelNodes?.legR) {
        this.modelNodes.legL.rotation.x = Math.sin(t * 4.5) * 0.42;
        this.modelNodes.legR.rotation.x = -Math.sin(t * 4.5) * 0.42;
      }

      // Outstretched solar arms & dangling diamond chains sway
      if (this.modelNodes?.armL && this.modelNodes?.armR) {
        this.modelNodes.armL.rotation.z = Math.sin(t * 2.5) * 0.08;
        this.modelNodes.armR.rotation.z = -Math.sin(t * 2.5) * 0.08;
      }

      if (this.modelNodes?.auraParticles) {
        this.modelNodes.auraParticles.rotation.y += delta * 1.6;
      }
    } else if (this.type === 'diggoblock') {
      // User request: "El diggoblock sea mas alto y tenga una animacion mas detallada"
      // Towering Colossal Excavator Mech Walk + Multi-Stage Digging Boom, Stick & Bucket Scoop + Swivel Turntable + Flashing Beacon!
      const t = this.animTime;
      const walkFreq = 5.4;
      const stride = Math.sin(t * walkFreq);

      // Heavy mechanical footstep impact & engine vibration
      const stompBounce = Math.abs(stride) * 0.32;
      const engineRumble = Math.sin(t * 36.0) * 0.018;
      this.group.position.y = this.position.y + stompBounce + engineRumble;

      // Imposing mech weight shift side-to-side & forward lean
      this.modelGroup.rotation.x = 0.07 + Math.abs(stride) * 0.04;
      this.modelGroup.rotation.z = stride * 0.05;

      // Tall articulated yellow & dark-iron mech legs marching heavily
      if (this.modelNodes?.legL && this.modelNodes?.legR) {
        this.modelNodes.legL.rotation.x = stride * 0.66;
        this.modelNodes.legR.rotation.x = -stride * 0.66;
      }

      // Swivel turntable & operator cab scanning left and right
      if (this.modelNodes?.chassisGroup) {
        this.modelNodes.chassisGroup.rotation.y = Math.sin(t * 2.2) * 0.14;
      }
      if (this.modelNodes?.head) {
        this.modelNodes.head.rotation.set(0, 0, 0);
      }

      // Multi-jointed Excavator Boom Arm & Bucket Scoop digging cycle!
      if (this.modelNodes?.armL) {
        const boomCycle = Math.sin(t * 3.8);
        this.modelNodes.armL.rotation.x = boomCycle * 0.38 - 0.12;
        this.modelNodes.armL.rotation.z = Math.cos(t * 3.8) * 0.06;
      }
      if (this.modelNodes?.jaw) {
        // Articulated digging bucket curling & scooping dirt rhythmically
        const scoopCurl = Math.sin(t * 3.8 - 1.1);
        this.modelNodes.jaw.rotation.x = scoopCurl * 0.55 + 0.15;
      }

      // Right side diesel engine counterweight high-frequency rumble
      if (this.modelNodes?.armR) {
        this.modelNodes.armR.position.y = -0.12 + Math.sin(t * 42.0) * 0.022;
      }

      // Rotating amber hazard beacon on cab roof!
      if (this.modelNodes?.propeller) {
        this.modelNodes.propeller.rotation.y += delta * 10.0;
      }

      // Roof work lights pulsing
      if (this.modelNodes?.yellowEyes) {
        const pulse = 1.0 + Math.sin(t * 14.0) * 0.15;
        this.modelNodes.yellowEyes.forEach((light) => {
          light.scale.set(pulse, pulse, pulse);
        });
      }

      if (this.modelNodes?.auraParticles) {
        this.modelNodes.auraParticles.rotation.y += delta * 2.0;
      }
    } else if (this.type === 'job_job_job_sahur') {
      // Job Job Job Sahur: Crisp Job Application Sheet marching urgently with waving stick arms & fluttering paper tilt!
      const t = this.animTime;
      const step = Math.sin(t * 8.5);
      this.group.position.y = this.position.y + Math.abs(step) * 0.26;

      if (this.modelNodes?.legL && this.modelNodes?.legR) {
        this.modelNodes.legL.rotation.x = step * 0.65;
        this.modelNodes.legR.rotation.x = -step * 0.65;
      }
      if (this.modelNodes?.head) {
        this.modelNodes.head.rotation.set(0, 0, 0);
      }
      if (this.modelNodes?.armL && this.modelNodes?.armR) {
        this.modelNodes.armL.rotation.x = -step * 0.55;
        this.modelNodes.armR.rotation.x = step * 0.55;
        this.modelNodes.armL.rotation.z = Math.sin(t * 6.0) * 0.18;
        this.modelNodes.armR.rotation.z = -Math.sin(t * 6.0) * 0.18;
      }
      if (this.modelNodes?.auraParticles) {
        this.modelNodes.auraParticles.rotation.y += delta * 1.8;
      }
    } else if (this.type === 'orcalero_orcala') {
      // Orcalero Orcala: Killer Whale trotting proudly on 4 Blue & White Nike Sneakers, tail flukes & flippers flapping!
      const t = this.animTime;
      const trot = Math.sin(t * 7.5);
      this.group.position.y = this.position.y + Math.abs(trot) * 0.24;

      if (this.modelNodes?.legFL && this.modelNodes?.legFR) {
        this.modelNodes.legFL.rotation.x = trot * 0.58;
        this.modelNodes.legFR.rotation.x = -trot * 0.58;
      }
      if (this.modelNodes?.legBL && this.modelNodes?.legBR) {
        this.modelNodes.legBL.rotation.x = -trot * 0.58;
        this.modelNodes.legBR.rotation.x = trot * 0.58;
      }
      if (this.modelNodes?.wingL && this.modelNodes?.wingR) {
        const flap = Math.sin(t * 7.5) * 0.28;
        this.modelNodes.wingL.rotation.z = flap;
        this.modelNodes.wingR.rotation.z = -flap;
      }
      if (this.modelNodes?.tailFin) {
        this.modelNodes.tailFin.rotation.x = Math.sin(t * 9.0) * 0.32;
      }
      if (this.modelNodes?.auraParticles) {
        this.modelNodes.auraParticles.rotation.y += delta * 2.2;
      }
    } else if (this.type === 'tiramisubmarini') {
      // Tiramisubmarini: Angry Multi-Toothed Tiramisu Submarine cruising with 6 rolling spoked wagon wheels, spinning rear propeller & angry turret scan!
      const t = this.animTime;
      const subBob = Math.sin(t * 4.8) * 0.24;
      this.group.position.y = this.position.y + 0.35 + subBob;
      this.modelGroup.rotation.x = Math.cos(t * 4.8) * 0.05;
      this.modelGroup.rotation.z = Math.sin(t * 2.8) * 0.04;

      // Spin rear submarine propeller rapidly
      if (this.modelNodes?.propeller) {
        this.modelNodes.propeller.rotation.z += delta * 14.0;
      }
      // Spin all 6 spoked wooden/bronze wagon wheels along the sides
      if (this.modelNodes?.spiderLegs) {
        for (const wheel of this.modelNodes.spiderLegs) {
          wheel.rotation.x += delta * 6.5;
        }
      }
      // Top angry conning-tower face stays focused forward
      if (this.modelNodes?.head) {
        this.modelNodes.head.rotation.set(0, 0, 0);
      }
      // Fierce multi-toothed grin chomping / clenching rhythmically
      if (this.modelNodes?.jaw) {
        const chomp = 1.0 + Math.sin(t * 9.0) * 0.08;
        this.modelNodes.jaw.scale.set(1.0, chomp, 1.0);
      }
      if (this.modelNodes?.auraParticles) {
        this.modelNodes.auraParticles.rotation.y += delta * 2.0;
      }
    } else if (this.type === 'bearini_guardini') {
      // Bearini Plammini Guardini: Heavy Hot-Pink Paladin Bear march, swinging Colossal Stone Warhammer!
      const t = this.animTime;
      const march = Math.sin(t * 6.4);
      this.group.position.y = this.position.y + Math.abs(march) * 0.28;

      if (this.modelNodes?.legL && this.modelNodes?.legR) {
        this.modelNodes.legL.rotation.x = march * 0.6;
        this.modelNodes.legR.rotation.x = -march * 0.6;
      }
      if (this.modelNodes?.armL && this.modelNodes?.armR) {
        // Right arm (armL node at -X) hefts and swings the massive stone warhammer
        this.modelNodes.armL.rotation.x = -0.22 + march * 0.38;
        this.modelNodes.armR.rotation.x = -march * 0.52;
      }
      if (this.modelNodes?.head) {
        this.modelNodes.head.rotation.set(0, 0, 0);
      }
      if (this.modelNodes?.auraParticles) {
        this.modelNodes.auraParticles.rotation.y += delta * 1.9;
      }
    } else if (this.type === 'hot_hotspot') {
      // Hot Hotspot: Panicking Skeleton walking & shaking phone looking for Wi-Fi!
      const t = this.animTime;
      const walk = Math.sin(t * 7.2);
      this.group.position.y = this.position.y + Math.abs(walk) * 0.26;

      if (this.modelNodes?.legL && this.modelNodes?.legR) {
        this.modelNodes.legL.rotation.x = walk * 0.62;
        this.modelNodes.legR.rotation.x = -walk * 0.62;
      }
      // Right arm shakes the No-WiFi smartphone up and down
      if (this.modelNodes?.armR) {
        this.modelNodes.armR.rotation.x = Math.sin(t * 9.5) * 0.24;
        this.modelNodes.armR.rotation.z = Math.cos(t * 7.0) * 0.12;
      }
      // Skull head stays stable forward (no crazy spinning)
      if (this.modelNodes?.head) {
        this.modelNodes.head.rotation.set(0, 0, 0);
      }
      if (this.modelNodes?.jaw) {
        this.modelNodes.jaw.position.y = -0.52 - Math.abs(Math.sin(t * 11.0)) * 0.08;
      }
      // Floating No-WiFi icon above head bobs and pulses
      if (this.modelNodes?.propeller) {
        const pulse = 1.0 + Math.sin(t * 8.0) * 0.12;
        this.modelNodes.propeller.scale.set(pulse, pulse, pulse);
        this.modelNodes.propeller.position.y = 1.38 + Math.sin(t * 4.5) * 0.1;
      }
      if (this.modelNodes?.auraParticles) {
        this.modelNodes.auraParticles.rotation.y += delta * 2.4;
      }
    } else if (this.type === 'tractoro_dinosauro') {
      // Tractoro Dinosauro: Rolling Golden Tractor Wheels, Engine Rumble & Roaring Dino Jaws!
      const t = this.animTime;
      const rumbleY = Math.abs(Math.sin(t * 14.0)) * 0.12;
      this.group.position.y = this.position.y + rumbleY;

      // Spin all 4 golden tractor wheels forward
      const wheelSpin = delta * 5.5;
      if (this.modelNodes?.legFL) this.modelNodes.legFL.rotation.x += wheelSpin;
      if (this.modelNodes?.legFR) this.modelNodes.legFR.rotation.x += wheelSpin;
      if (this.modelNodes?.legBL) this.modelNodes.legBL.rotation.x += wheelSpin * 0.7;
      if (this.modelNodes?.legBR) this.modelNodes.legBR.rotation.x += wheelSpin * 0.7;

      // Dino roaring jaw chomp & tiny T-Rex arms wave
      if (this.modelNodes?.jaw) {
        this.modelNodes.jaw.rotation.x = -0.38 - Math.abs(Math.sin(t * 4.5)) * 0.25;
      }
      if (this.modelNodes?.armL && this.modelNodes?.armR) {
        this.modelNodes.armL.rotation.x = Math.sin(t * 6.0) * 0.35;
        this.modelNodes.armR.rotation.x = -Math.sin(t * 6.0) * 0.35;
      }
      if (this.modelNodes?.auraParticles) {
        this.modelNodes.auraParticles.rotation.y += delta * 2.2;
      }
    } else if (this.type === 'la_superior_combinacion') {
      // User request: "la animacion de la franja roja,es como andando pero como que es muy grande (es de alto como el garbagzilla)"
      // Colossal Titan Heavy Walking Stride (like Garbagzilla Mecha walking heavily down the red strip!)
      const t = this.animTime;
      const walkFreq = 6.2; // Heavy, deliberate giant footsteps
      const stride = Math.sin(t * walkFreq);

      // Heavy titan footstep impact bounce & weight shift
      const stompBounce = Math.abs(stride) * 0.34;
      this.group.position.y = this.position.y + stompBounce;

      // Imposing forward lean & heavy side-to-side shoulder/pelvis weight transfer
      this.modelGroup.rotation.x = 0.08 + Math.abs(stride) * 0.04;
      this.modelGroup.rotation.z = stride * 0.055;
      this.modelGroup.rotation.y = -stride * 0.045;

      // Colossal green Garbagzilla legs marching with heavy knee drive
      if (this.modelNodes?.legL && this.modelNodes?.legR) {
        this.modelNodes.legL.rotation.x = stride * 0.72;
        this.modelNodes.legR.rotation.x = -stride * 0.72;
      }

      // Asymmetric Titan Arms: Right white cannon & Left glowing pink fist swinging with heavy momentum
      if (this.modelNodes?.armR && this.modelNodes?.armL) {
        this.modelNodes.armR.rotation.x = -stride * 0.58;
        this.modelNodes.armL.rotation.x = stride * 0.58;
        this.modelNodes.armR.rotation.z = -0.08 - Math.abs(stride) * 0.05;
        this.modelNodes.armL.rotation.z = 0.08 + Math.abs(stride) * 0.05;
      }

      // Golden banana/dragon shoulder horns/wings flexing with each heavy step
      if (this.modelNodes?.wingL && this.modelNodes?.wingR) {
        const wingFlex = Math.sin(t * walkFreq * 2.0) * 0.12;
        this.modelNodes.wingL.rotation.z = wingFlex;
        this.modelNodes.wingR.rotation.z = -wingFlex;
      }

      // Top angry smokestack turret head stays focused forward with giant stride
      if (this.modelNodes?.head) {
        this.modelNodes.head.rotation.set(Math.abs(stride) * 0.05, 0, 0);
      }

      // Front waist bronze wagon wheels spinning as it marches forward
      if (this.modelNodes?.spiderLegs) {
        for (const wheel of this.modelNodes.spiderLegs) {
          wheel.rotation.z -= delta * 3.8;
        }
      }

      if (this.modelNodes?.auraParticles) {
        this.modelNodes.auraParticles.rotation.y += delta * 2.0;
      }
    } else if (this.type === 'tralalero_tralala') {
      // Tralalero Shark Swimming & Leg Walking
      const swimBob = Math.sin(this.animTime * animRate) * 0.18;
      const swimPitch = Math.cos(this.animTime * animRate) * 0.08;
      this.group.position.y = this.position.y + Math.abs(swimBob);
      this.modelGroup.rotation.x = swimPitch;

      if (this.modelNodes?.tailFin) {
        this.modelNodes.tailFin.rotation.y = Math.sin(this.animTime * animRate * 1.4) * 0.45;
      }
      if (this.modelNodes?.legFL && this.modelNodes?.legFR) {
        this.modelNodes.legFL.rotation.x = Math.sin(this.animTime * animRate) * 0.55;
        this.modelNodes.legFR.rotation.x = -Math.sin(this.animTime * animRate) * 0.55;
      }
      if (this.modelNodes?.legBL && this.modelNodes?.legBR) {
        this.modelNodes.legBL.rotation.x = -Math.sin(this.animTime * animRate) * 0.55;
        this.modelNodes.legBR.rotation.x = Math.sin(this.animTime * animRate) * 0.55;
      }
      if (this.modelNodes?.auraParticles) {
        this.modelNodes.auraParticles.rotation.y += delta * 2.8;
      }
    } else if (this.type === 'cocofanto_elefanto') {
      // Cocofanto Elefanto Stomp & Ear/Trunk Swing
      const stomp = Math.abs(Math.sin(this.animTime * animRate)) * 0.22;
      this.group.position.y = this.position.y + stomp;

      if (this.modelNodes?.trunk) {
        this.modelNodes.trunk.rotation.x = Math.sin(this.animTime * animRate * 0.8) * 0.35 + 0.1;
      }
      if (this.modelNodes?.earL && this.modelNodes?.earR) {
        const flap = Math.sin(this.animTime * animRate * 0.9) * 0.3;
        this.modelNodes.earL.rotation.y = -flap;
        this.modelNodes.earR.rotation.y = flap;
      }
      if (this.modelNodes?.legFL && this.modelNodes?.legFR) {
        this.modelNodes.legFL.rotation.x = Math.sin(this.animTime * animRate) * 0.5;
        this.modelNodes.legFR.rotation.x = -Math.sin(this.animTime * animRate) * 0.5;
      }
      if (this.modelNodes?.legBL && this.modelNodes?.legBR) {
        this.modelNodes.legBL.rotation.x = -Math.sin(this.animTime * animRate) * 0.5;
        this.modelNodes.legBR.rotation.x = Math.sin(this.animTime * animRate) * 0.5;
      }
      if (this.modelNodes?.auraParticles) {
        this.modelNodes.auraParticles.rotation.y += delta * 1.8;
      }
    } else if (this.type === 'la_vaca_saturno') {
      // Celestial Saturn Microgravity Wobble (anillos quietos y fijos sin moverse)
      const cosmicWobble = Math.sin(this.animTime * 2.2) * 0.15;
      this.group.position.y = this.position.y + cosmicWobble;

      // Anillos estáticos (no se mueven)
      if (this.modelNodes?.legFL && this.modelNodes?.legFR) {
        this.modelNodes.legFL.rotation.x = Math.sin(this.animTime * animRate * 0.6) * 0.2;
        this.modelNodes.legFR.rotation.x = -Math.sin(this.animTime * animRate * 0.6) * 0.2;
      }
      if (this.modelNodes?.auraParticles) {
        this.modelNodes.auraParticles.rotation.y += delta * 1.2;
      }
    } else if (this.type === 'liri_liri_larila') {
      // Lirilì Larilà Stomp & Ears/Trunk swing
      const stomp = Math.abs(Math.sin(this.animTime * animRate)) * 0.2;
      this.group.position.y = this.position.y + stomp;
      if (this.modelNodes?.trunk) {
        this.modelNodes.trunk.rotation.x = Math.sin(this.animTime * animRate * 0.8) * 0.35 + 0.1;
      }
      if (this.modelNodes?.earL && this.modelNodes?.earR) {
        const flap = Math.sin(this.animTime * animRate * 0.9) * 0.25;
        this.modelNodes.earL.rotation.y = -flap;
        this.modelNodes.earR.rotation.y = flap;
      }
      if (this.modelNodes?.legFL && this.modelNodes?.legFR) {
        this.modelNodes.legFL.rotation.x = Math.sin(this.animTime * animRate) * 0.5;
        this.modelNodes.legFR.rotation.x = -Math.sin(this.animTime * animRate) * 0.5;
      }
      if (this.modelNodes?.legBL && this.modelNodes?.legBR) {
        this.modelNodes.legBL.rotation.x = -Math.sin(this.animTime * animRate) * 0.5;
        this.modelNodes.legBR.rotation.x = Math.sin(this.animTime * animRate) * 0.5;
      }
    } else if (this.type === 'capuchino_asasino') {
      // Ninja Stride with swinging twin katanas
      const bounce = Math.abs(Math.sin(this.animTime * animRate)) * 0.28;
      this.group.position.y = this.position.y + bounce;
      if (this.modelNodes?.wingL) {
        this.modelNodes.wingL.rotation.x = Math.sin(this.animTime * animRate) * 0.45;
      }
      if (this.modelNodes?.wingR) {
        this.modelNodes.wingR.rotation.x = -Math.sin(this.animTime * animRate) * 0.45;
      }
      if (this.modelNodes?.legFL && this.modelNodes?.legFR) {
        this.modelNodes.legFL.rotation.x = Math.sin(this.animTime * animRate) * 0.55;
        this.modelNodes.legFR.rotation.x = -Math.sin(this.animTime * animRate) * 0.55;
      }
    } else if (this.type === 'pipi_kiw') {
      // Pipi Kiw Waddle with rotating kiwi mane and wagging tail
      const hop = Math.abs(Math.sin(this.animTime * animRate)) * 0.26;
      this.group.position.y = this.position.y + hop;
      if (this.modelNodes?.tailFin) {
        this.modelNodes.tailFin.rotation.y = Math.sin(this.animTime * animRate * 1.5) * 0.45;
      }
      if (this.modelNodes?.legFL && this.modelNodes?.legFR) {
        this.modelNodes.legFL.rotation.x = Math.sin(this.animTime * animRate) * 0.55;
        this.modelNodes.legFR.rotation.x = -Math.sin(this.animTime * animRate) * 0.55;
      }
    } else if (this.type === 'boneca_ambalabu') {
      // Boneca Ambalabu: Tire rolls forward, frog head wobbles and piano teeth bounce!
      const bounce = Math.abs(Math.sin(this.animTime * animRate)) * 0.32;
      this.group.position.y = this.position.y + bounce;
      if (this.modelNodes?.wheelGroup) {
        this.modelNodes.wheelGroup.rotation.x += delta * 5.0;
      }
      if (this.modelNodes?.head) {
        this.modelNodes.head.rotation.z = Math.sin(this.animTime * animRate * 0.9) * 0.22;
        this.modelNodes.head.rotation.x = Math.cos(this.animTime * animRate * 1.8) * 0.15;
      }
      if (this.modelNodes?.legFL && this.modelNodes?.legFR) {
        this.modelNodes.legFL.rotation.x = Math.sin(this.animTime * animRate) * 0.65;
        this.modelNodes.legFR.rotation.x = -Math.sin(this.animTime * animRate) * 0.65;
      }
    } else if (this.type === 'ballerina_capuchina') {
      // Graceful Ballerina Pirouette Float & Sway
      const floatY = Math.sin(this.animTime * 2.5) * 0.2;
      this.group.position.y = this.position.y + 0.15 + floatY;
      if (this.modelNodes?.wingL && this.modelNodes?.wingR) {
        this.modelNodes.wingL.rotation.z = Math.sin(this.animTime * 2.0) * 0.25;
        this.modelNodes.wingR.rotation.z = -Math.sin(this.animTime * 2.0) * 0.25;
      }
      if (this.modelNodes?.auraParticles) {
        this.modelNodes.auraParticles.rotation.y += delta * 2.2;
      }
    } else if (this.type === 'mastodontico_telepidione') {
      // Brainrot God Heavy Foot Stomp & Cosmic Aura Spin
      const stomp = Math.abs(Math.sin(this.animTime * 3.0)) * 0.35;
      this.group.position.y = this.position.y + stomp;
      if (this.modelNodes?.legFL) {
        this.modelNodes.legFL.rotation.x = Math.sin(this.animTime * 3.0) * 0.3;
      }
      if (this.modelNodes?.auraParticles) {
        this.modelNodes.auraParticles.rotation.y += delta * 3.0;
      }
    } else if (this.type === 'agarrini_la_palini') {
      // Brainrot God Earth Vibration
      const hop = Math.abs(Math.sin(this.animTime * 2.5)) * 0.25;
      this.group.position.y = this.position.y + hop;
      if (this.modelNodes?.auraParticles) {
        this.modelNodes.auraParticles.rotation.y += delta * 2.0;
      }
    } else if (this.type === 'le_abrancinni_patatas') {
      // Cheerful kid waddling and munching french fries
      const bounce = Math.abs(Math.sin(this.animTime * animRate)) * 0.3;
      this.group.position.y = this.position.y + bounce;
      if (this.modelNodes?.wingL) {
        this.modelNodes.wingL.rotation.x = -0.3 + Math.sin(this.animTime * animRate * 1.2) * 0.35;
      }
      if (this.modelNodes?.legFL && this.modelNodes?.legFR) {
        this.modelNodes.legFL.rotation.x = Math.sin(this.animTime * animRate) * 0.55;
        this.modelNodes.legFR.rotation.x = -Math.sin(this.animTime * animRate) * 0.55;
      }
    } else if (this.type === 'la_esok_sekolah') {
      // Cheerful Pink School: Swaying tower, waving sign with 9, waving right arm, rotating aura!
      const bounce = Math.abs(Math.sin(this.animTime * animRate)) * 0.35;
      this.group.position.y = this.position.y + bounce;
      if (this.modelNodes?.head) {
        this.modelNodes.head.rotation.z = Math.sin(this.animTime * animRate * 1.5) * 0.22;
      }
      if (this.modelNodes?.wingL) {
        this.modelNodes.wingL.rotation.z = -0.5 + Math.sin(this.animTime * animRate * 1.2) * 0.35;
      }
      if (this.modelNodes?.wingR) {
        this.modelNodes.wingR.rotation.z = 0.4 + Math.sin(this.animTime * animRate * 1.5) * 0.38;
      }
      if (this.modelNodes?.auraSphere) {
        this.modelNodes.auraSphere.rotation.y += delta * 1.6;
      }
      if (this.modelNodes?.auraParticles) {
        this.modelNodes.auraParticles.rotation.y += delta * 3.2;
      }
      if (this.modelNodes?.legFL && this.modelNodes?.legFR) {
        this.modelNodes.legFL.rotation.x = Math.sin(this.animTime * animRate) * 0.55;
        this.modelNodes.legFR.rotation.x = -Math.sin(this.animTime * animRate) * 0.55;
      }
    } else if (this.type === 'fishini_mechinini') {
      // Eternal Mech Walk Animation
      const stomp = Math.abs(Math.sin(this.animTime * animRate)) * 0.25;
      this.group.position.y = this.position.y + stomp;

      // Heavy arm swing
      if (this.mechLeftArmGroup) {
        this.mechLeftArmGroup.rotation.x = Math.sin(this.animTime * animRate) * 0.55;
      }
      if (this.mechRightArmGroup) {
        this.mechRightArmGroup.rotation.x = -Math.sin(this.animTime * animRate) * 0.55;
      }

      // Robotic leg pump
      if (this.mechLeftLegGroup) {
        this.mechLeftLegGroup.rotation.x = -Math.sin(this.animTime * animRate) * 0.6;
      }
      if (this.mechRightLegGroup) {
        this.mechRightLegGroup.rotation.x = Math.sin(this.animTime * animRate) * 0.6;
      }

      // Rotating lightning sparks
      if (this.mechSparksGroup) {
        this.mechSparksGroup.rotation.y += delta * 3.5;
      }
    } else if (this.type === 'tim_chesse') {
      // Suited rat swagger groove
      const bounce = Math.abs(Math.sin(this.animTime * animRate)) * 0.28;
      this.group.position.y = this.position.y + bounce;
      if (this.modelNodes?.wingL && this.modelNodes?.wingR) {
        this.modelNodes.wingL.rotation.x = Math.sin(this.animTime * animRate) * 0.65;
        this.modelNodes.wingR.rotation.x = -Math.sin(this.animTime * animRate) * 0.65;
        this.modelNodes.wingL.rotation.z = 0.2 + Math.cos(this.animTime * animRate * 0.7) * 0.2;
        this.modelNodes.wingR.rotation.z = -0.2 - Math.cos(this.animTime * animRate * 0.7) * 0.2;
      }
      if (this.modelNodes?.legFL && this.modelNodes?.legFR) {
        this.modelNodes.legFL.rotation.x = -Math.sin(this.animTime * animRate) * 0.6;
        this.modelNodes.legFR.rotation.x = Math.sin(this.animTime * animRate) * 0.6;
      }
      if (this.modelNodes?.head) {
        this.modelNodes.head.rotation.y = Math.sin(this.animTime * animRate * 0.5) * 0.25;
      }
    } else if (this.type === 'noobinini_pizzanini') {
      // Waving pizza slice in right arm, pumping left arm
      const bounce = Math.abs(Math.sin(this.animTime * animRate)) * 0.32;
      this.group.position.y = this.position.y + bounce;
      if (this.modelNodes?.wingL && this.modelNodes?.wingR) {
        this.modelNodes.wingR.rotation.x = -0.4 + Math.sin(this.animTime * animRate * 1.3) * 0.5;
        this.modelNodes.wingR.rotation.z = -0.2 + Math.cos(this.animTime * animRate) * 0.3;
        this.modelNodes.wingL.rotation.x = Math.sin(this.animTime * animRate) * 0.5;
      }
      if (this.modelNodes?.legFL && this.modelNodes?.legFR) {
        this.modelNodes.legFL.rotation.x = Math.sin(this.animTime * animRate) * 0.6;
        this.modelNodes.legFR.rotation.x = -Math.sin(this.animTime * animRate) * 0.6;
      }
    } else if (this.type === 'fluriflura') {
      // Penguin flippers flapping rapidly and happy waddle
      const bounce = Math.abs(Math.sin(this.animTime * animRate * 1.3)) * 0.35;
      this.group.position.y = this.position.y + bounce;
      if (this.modelNodes?.wingL && this.modelNodes?.wingR) {
        const flap = Math.sin(this.animTime * animRate * 2.2) * 0.7;
        this.modelNodes.wingL.rotation.z = flap;
        this.modelNodes.wingR.rotation.z = -flap;
        this.modelNodes.wingL.rotation.x = Math.cos(this.animTime * animRate) * 0.3;
        this.modelNodes.wingR.rotation.x = Math.cos(this.animTime * animRate) * 0.3;
      }
      if (this.modelNodes?.legFL && this.modelNodes?.legFR) {
        this.modelNodes.legFL.rotation.x = Math.sin(this.animTime * animRate) * 0.5;
        this.modelNodes.legFR.rotation.x = -Math.sin(this.animTime * animRate) * 0.5;
      }
    } else if (this.type === 'talpa_di_fero') {
      // Steampunk mole digging motion with brass claws
      const bounce = Math.abs(Math.sin(this.animTime * animRate)) * 0.22;
      this.group.position.y = this.position.y + bounce;
      if (this.modelNodes?.wingL && this.modelNodes?.wingR) {
        this.modelNodes.wingL.rotation.x = Math.sin(this.animTime * animRate * 1.5) * 0.7;
        this.modelNodes.wingR.rotation.x = -Math.sin(this.animTime * animRate * 1.5) * 0.7;
      }
      if (this.modelNodes?.head) {
        this.modelNodes.head.rotation.y = Math.sin(this.animTime * animRate * 0.8) * 0.3;
      }
    } else if (this.type === 'svinina_bombardino') {
      // Bouncing bomb pig with wiggling ears and trotter trot
      const bounce = Math.abs(Math.sin(this.animTime * animRate * 1.3)) * 0.28;
      this.group.position.y = this.position.y + bounce;
      if (this.modelNodes?.earL && this.modelNodes?.earR) {
        const earWiggle = Math.sin(this.animTime * animRate * 2.0) * 0.35;
        this.modelNodes.earL.rotation.z = earWiggle;
        this.modelNodes.earR.rotation.z = -earWiggle;
      }
      if (this.modelNodes?.legFL && this.modelNodes?.legFR) {
        this.modelNodes.legFL.rotation.x = Math.sin(this.animTime * animRate) * 0.55;
        this.modelNodes.legFR.rotation.x = -Math.sin(this.animTime * animRate) * 0.55;
      }
      if (this.modelNodes?.legBL && this.modelNodes?.legBR) {
        this.modelNodes.legBL.rotation.x = -Math.sin(this.animTime * animRate) * 0.55;
        this.modelNodes.legBR.rotation.x = Math.sin(this.animTime * animRate) * 0.55;
      }
    } else if (this.type === 'tirilikalika_tirilikalika') {
      // Tirilikalika Tirilikalika: Stomping robot bird gait, rooster head bobbing & pecking, AC unit metallic hop!
      const hop = Math.abs(Math.sin(this.animTime * animRate * 1.1)) * 0.32;
      this.group.position.y = this.position.y + hop;

      // Pecking head motion
      if (this.modelNodes?.head) {
        this.modelNodes.head.rotation.x = Math.sin(this.animTime * animRate * 1.5) * 0.35 + 0.1;
        this.modelNodes.head.rotation.z = Math.cos(this.animTime * animRate) * 0.15;
      }

      // Robotic taloned legs stepping firmly
      if (this.modelNodes?.legFL && this.modelNodes?.legFR) {
        this.modelNodes.legFL.rotation.x = Math.sin(this.animTime * animRate) * 0.65;
        this.modelNodes.legFR.rotation.x = -Math.sin(this.animTime * animRate) * 0.65;
      }
    } else if (this.type === 'rhino_tosterino') {
      // Rhino Tosterino: Heavy rhino lumbering stride, nodding horn, toasts bouncing up & down!
      const bounce = Math.abs(Math.sin(this.animTime * animRate * 0.9)) * 0.24;
      this.group.position.y = this.position.y + bounce;

      // Rhino head nodding with its massive horn
      if (this.modelNodes?.head) {
        this.modelNodes.head.rotation.x = Math.sin(this.animTime * animRate * 0.8) * 0.22 - 0.05;
        this.modelNodes.head.rotation.y = Math.cos(this.animTime * animRate * 0.4) * 0.12;
      }

      // 4 heavy rhino legs lumbering
      if (this.modelNodes?.legFL && this.modelNodes?.legFR) {
        this.modelNodes.legFL.rotation.x = Math.sin(this.animTime * animRate) * 0.55;
        this.modelNodes.legFR.rotation.x = -Math.sin(this.animTime * animRate) * 0.55;
      }
      if (this.modelNodes?.legBL && this.modelNodes?.legBR) {
        this.modelNodes.legBL.rotation.x = -Math.sin(this.animTime * animRate) * 0.55;
        this.modelNodes.legBR.rotation.x = Math.sin(this.animTime * animRate) * 0.55;
      }

      // Toasts popping up and down inside the toaster!
      if (this.modelNodes?.wingL && this.modelNodes?.wingR) {
        const toastPop = Math.abs(Math.sin(this.animTime * animRate * 1.8)) * 0.22;
        this.modelNodes.wingL.position.y = 1.74 + toastPop;
        this.modelNodes.wingR.position.y = 1.79 + Math.abs(Math.cos(this.animTime * animRate * 1.8)) * 0.18;
      }
    } else if (this.type === 'frigo_camelo') {
      // Frigo Camelo: Sinuous camel neck swaying, trotting brown dress shoes, fridge gently rocking!
      const trottingBounce = Math.abs(Math.sin(this.animTime * animRate)) * 0.28;
      this.group.position.y = this.position.y + trottingBounce;

      // Camel neck & head swaying gracefully forward and side-to-side
      if (this.modelNodes?.head) {
        this.modelNodes.head.rotation.z = Math.sin(this.animTime * animRate * 0.7) * 0.24;
        this.modelNodes.head.rotation.x = Math.cos(this.animTime * animRate * 1.2) * 0.18;
      }

      // Brown leather shoes marching
      if (this.modelNodes?.legFL && this.modelNodes?.legFR) {
        this.modelNodes.legFL.rotation.x = Math.sin(this.animTime * animRate) * 0.6;
        this.modelNodes.legFR.rotation.x = -Math.sin(this.animTime * animRate) * 0.6;
      }
    } else if (this.type === 'antonioo') {
      // Antonioo: Formal gentleman strut, proud posture, glasses bobbing, arms akimbo swaying!
      const strutBounce = Math.abs(Math.sin(this.animTime * animRate * 1.1)) * 0.22;
      this.group.position.y = this.position.y + strutBounce;

      // Gentleman head bobbing with beanie and glasses
      if (this.modelNodes?.head) {
        this.modelNodes.head.rotation.x = Math.sin(this.animTime * animRate * 2.0) * 0.12 - 0.04;
        this.modelNodes.head.rotation.y = Math.sin(this.animTime * animRate * 0.6) * 0.18;
      }

      // Hands on hips subtle rhythm rotation
      if (this.modelNodes?.armL && this.modelNodes?.armR) {
        const armSway = Math.sin(this.animTime * animRate) * 0.14;
        this.modelNodes.armL.rotation.y = armSway;
        this.modelNodes.armR.rotation.y = -armSway;
      }

      // Suit trousers and dress shoes stepping sharply
      if (this.modelNodes?.legFL && this.modelNodes?.legFR) {
        this.modelNodes.legFL.rotation.x = Math.sin(this.animTime * animRate) * 0.55;
        this.modelNodes.legFR.rotation.x = -Math.sin(this.animTime * animRate) * 0.55;
      }
    } else if (this.type === 'garbagzilla') {
      // -------------------------------------------------------------------
      // GARBAGZILLA TRANSFORMER CONVEYOR CYCLE (8.0s loop):
      // 0.0s - 2.6s: Heavy Garbage Truck Cruise (wheels spin, amber beacons strobe, suspension sway)
      // 2.6s - 4.2s: Multi-Stage Mechanical Transformer Unfolding (truck splits -> limbs/backContainer unfold -> stomp lock)
      // 4.2s - 7.1s: Heavy Mecha Sprint (torso twist, high leg drive, arm pump, backpack inertia, beacons & footfalls)
      // 7.1s - 8.0s: Mechanical Fold-Back into Truck Mode
      // -------------------------------------------------------------------
      const cycleDuration = 8.0;
      const cycleTime = this.animTime % cycleDuration;
      const truck = this.modelNodes?.truckGroup;
      const robot = this.modelNodes?.robotGroup;
      const torso = this.modelNodes?.gzTorso;
      const backPack = this.modelNodes?.backContainer;
      const beacons = this.modelNodes?.gzBeacons;

      if (this.modelNodes?.wheelGroup) {
        this.modelNodes.wheelGroup.rotation.x = 0;
      }

      // Alternating strobe beacons across truck/robot modes
      if (beacons) {
        beacons.forEach((bcn, idx) => {
          const mat = bcn.material as THREE.MeshStandardMaterial;
          if (mat && 'emissiveIntensity' in mat) {
            const flash = Math.sin(this.animTime * 11.0 + idx * Math.PI) > 0 ? 2.1 : 0.45;
            mat.emissiveIntensity = flash;
          }
        });
      }

      if (cycleTime < 2.6) {
        // PHASE 1: TRUCK CRUISE (0.0s - 2.6s)
        if (truck) {
          truck.visible = true;
          truck.scale.set(1, 1, 1);
          truck.position.set(0, 0, 0);
          truck.rotation.x = -0.03 + Math.sin(this.animTime * 14.0) * 0.016;
          truck.rotation.z = Math.sin(this.animTime * 7.5) * 0.02;
          truck.rotation.y = Math.sin(this.animTime * 4.5) * 0.025;
        }
        if (robot) {
          robot.visible = false;
        }

        const rumble = Math.sin(this.animTime * 34.0) * 0.026;
        this.group.position.y = this.position.y + rumble;

        if (this.modelNodes?.truckWheels) {
          for (const wheel of this.modelNodes.truckWheels) {
            wheel.rotation.x += delta * 16.0;
          }
        }
      } else if (cycleTime < 4.2) {
        // PHASE 2: MECHANICAL TRANSFORMER UNFOLDING (2.6s - 4.2s)
        const t = (cycleTime - 2.6) / 1.6;

        if (t < 0.34) {
          // 2A: Truck brakes hard, lifts front axle & unlocks chassis
          const subT = t / 0.34;
          const ease = subT * subT;
          if (truck) {
            truck.visible = true;
            truck.rotation.x = -ease * 0.45;
            truck.position.y = ease * 0.42;
            const sx = 1.0 + ease * 0.12;
            const sy = 1.0 - ease * 0.14;
            const sz = 1.0 - ease * 0.32;
            truck.scale.set(sx, sy, sz);
          }
          if (robot) {
            robot.visible = false;
          }
          this.group.position.y = this.position.y + Math.sin(this.animTime * 48.0) * 0.06;
        } else if (t < 0.76) {
          // 2B: Robot limbs & compactor unfold cleanly from folded truck geometry
          const subT = (t - 0.34) / 0.42;
          const smooth = 1 - Math.pow(1 - subT, 3);
          if (truck) truck.visible = false;
          if (robot) {
            robot.visible = true;
            robot.scale.set(1, 1, 1);
            robot.position.set(0, (1 - smooth) * -0.45 + Math.sin(smooth * Math.PI) * 0.25, 0);
            robot.rotation.x = (1 - smooth) * 0.48;
            robot.rotation.z = Math.sin(subT * Math.PI * 3) * 0.04;
            robot.rotation.y = 0;

            if (torso) {
              torso.rotation.set((1 - smooth) * -0.35, 0, 0);
            }
            if (backPack) {
              // Compactor hinges from flat truck bed (0.78 rad) into upright rear backpack (0)
              backPack.rotation.x = (1 - smooth) * 0.78;
            }
            if (this.modelNodes?.head) {
              this.modelNodes.head.position.y = 3.35 + smooth * 0.49;
              this.modelNodes.head.rotation.x = (1 - smooth) * 0.45;
            }
            if (this.modelNodes?.armL && this.modelNodes?.armR) {
              // Arms unfold outward from tucked side fenders
              this.modelNodes.armL.rotation.z = (1 - smooth) * 1.25 + 0.14;
              this.modelNodes.armR.rotation.z = -((1 - smooth) * 1.25 + 0.14);
              this.modelNodes.armL.rotation.x = (1 - smooth) * -1.35 + 0.1;
              this.modelNodes.armR.rotation.x = (1 - smooth) * -1.35 + 0.1;
            }
            if (this.modelNodes?.legFL && this.modelNodes?.legFR) {
              // Legs kick out from folded undercarriage
              this.modelNodes.legFL.rotation.x = (1 - smooth) * -1.15;
              this.modelNodes.legFR.rotation.x = (1 - smooth) * -1.05;
            }
          }
          this.group.position.y = this.position.y + Math.sin(this.animTime * 42.0) * 0.045;
        } else {
          // 2C: Heavy ground stomp & chest lock-in
          const subT = (t - 0.76) / 0.24;
          if (truck) truck.visible = false;
          if (robot) {
            robot.visible = true;
            robot.scale.set(1, 1, 1);
            robot.position.set(0, 0, 0);
            robot.rotation.set((1 - subT) * 0.12, 0, 0);

            if (torso) torso.rotation.set(0, 0, 0);
            if (backPack) backPack.rotation.x = Math.sin(subT * Math.PI) * -0.08;
            if (this.modelNodes?.head) {
              this.modelNodes.head.position.y = 3.84;
              this.modelNodes.head.rotation.set(Math.sin(subT * Math.PI) * 0.14, 0, 0);
            }
            if (this.modelNodes?.armL && this.modelNodes?.armR) {
              this.modelNodes.armL.rotation.x = 0.15 + Math.sin(subT * Math.PI) * 0.35;
              this.modelNodes.armR.rotation.x = 0.15 - Math.sin(subT * Math.PI) * 0.35;
              this.modelNodes.armL.rotation.z = 0.14;
              this.modelNodes.armR.rotation.z = -0.14;
            }
            if (this.modelNodes?.legFL && this.modelNodes?.legFR) {
              this.modelNodes.legFL.rotation.set(0, 0, 0);
              this.modelNodes.legFR.rotation.set(0, 0, 0);
            }
          }
          this.group.position.y = this.position.y + Math.sin(subT * Math.PI) * 0.2;
        }
      } else if (cycleTime < 7.1) {
        // PHASE 3: DETAILED HEAVY MECHA RUNNING (4.2s - 7.1s)
        if (truck) truck.visible = false;
        if (robot) {
          robot.visible = true;
          robot.scale.set(1, 1, 1);
          robot.position.set(0, 0, 0);

          const runPhase = cycleTime - 4.2;
          const runRate = 11.0;
          const stride = Math.sin(runPhase * runRate);
          const doubleStep = Math.abs(stride);

          // Forward aggressive charge lean + shoulder roll
          robot.rotation.x = 0.22 + doubleStep * 0.05;
          robot.rotation.z = stride * 0.065;
          robot.rotation.y = -stride * 0.04;

          // Torso counter-twists dynamically with arm drive
          if (torso) {
            torso.rotation.y = stride * 0.16;
            torso.rotation.z = -stride * 0.05;
            torso.rotation.x = Math.sin(runPhase * runRate * 2.0) * 0.045;
          }

          // Heavy compactor backpack inertial bounce on back
          if (backPack) {
            backPack.rotation.x = -0.05 + doubleStep * 0.1;
          }

          // Double-peak heavy mecha footstep bounce
          const stompBounce = Math.pow(doubleStep, 1.35) * 0.44;
          this.group.position.y = this.position.y + stompBounce;

          // Pumping hydraulic arms
          if (this.modelNodes?.armL && this.modelNodes?.armR) {
            this.modelNodes.armL.rotation.x = stride * 1.18;
            this.modelNodes.armR.rotation.x = -stride * 1.18;
            this.modelNodes.armL.rotation.z = 0.2 + Math.max(0, stride) * 0.1;
            this.modelNodes.armR.rotation.z = -0.2 - Math.max(0, -stride) * 0.1;
          }

          // High knee drive leg strides with subtle outward stance
          if (this.modelNodes?.legFL && this.modelNodes?.legFR) {
            this.modelNodes.legFL.rotation.x = -stride * 1.08;
            this.modelNodes.legFR.rotation.x = stride * 1.08;
            this.modelNodes.legFL.rotation.z = 0.04;
            this.modelNodes.legFR.rotation.z = -0.04;
          }

          // Head tracks forward and counter-balances torso twist
          if (this.modelNodes?.head) {
            this.modelNodes.head.position.y = 3.84;
            this.modelNodes.head.rotation.x = 0.14 + Math.sin(runPhase * runRate * 2.0) * 0.08;
            this.modelNodes.head.rotation.y = -stride * 0.1 + Math.sin(runPhase * 3.0) * 0.1;
          }
        }
      } else {
        // PHASE 4: MECHANICAL FOLD-BACK INTO TRUCK MODE (7.1s - 8.0s)
        const tBack = (cycleTime - 7.1) / 0.9;
        const smooth = tBack * tBack * (3 - 2 * tBack);

        if (smooth < 0.65) {
          // 4A: Robot folds limbs & compactor down toward truck silhouette
          const subT = smooth / 0.65;
          if (truck) truck.visible = false;
          if (robot) {
            robot.visible = true;
            robot.scale.set(1, 1, 1);
            robot.position.set(0, -subT * 0.4, 0);
            robot.rotation.x = (1 - subT) * 0.22 + subT * 0.38;
            robot.rotation.z = 0;
            robot.rotation.y = 0;
            if (torso) torso.rotation.set(0, 0, 0);
            if (backPack) backPack.rotation.x = subT * 0.72;
            if (this.modelNodes?.armL && this.modelNodes?.armR) {
              this.modelNodes.armL.rotation.z = 0.15 + subT * 1.1;
              this.modelNodes.armR.rotation.z = -0.15 - subT * 1.1;
              this.modelNodes.armL.rotation.x = -subT * 1.2;
              this.modelNodes.armR.rotation.x = -subT * 1.2;
            }
            if (this.modelNodes?.legFL && this.modelNodes?.legFR) {
              this.modelNodes.legFL.rotation.x = -subT * 1.1;
              this.modelNodes.legFR.rotation.x = -subT * 1.1;
            }
            if (this.modelNodes?.head) {
              this.modelNodes.head.position.y = 3.84 - subT * 0.48;
            }
          }
        } else {
          // 4B: Truck settles onto suspension & spins up wheels
          const subT = (smooth - 0.65) / 0.35;
          if (robot) robot.visible = false;
          if (truck) {
            truck.visible = true;
            truck.scale.set(1, 1, 1);
            truck.rotation.x = (1 - subT) * -0.32;
            truck.position.y = (1 - subT) * 0.35;
          }
          if (this.modelNodes?.truckWheels) {
            for (const wheel of this.modelNodes.truckWheels) {
              wheel.rotation.x += delta * 12.0;
            }
          }
        }

        this.group.position.y = this.position.y + Math.sin(this.animTime * 42.0) * 0.045;
      }
    } else if (this.type === 'jetzilla') {
      // -------------------------------------------------------------------
      // JETZILLA TRANSFORMER CONVEYOR CYCLE (8.0s loop):
      // 0.0s - 2.5s: Supersonic Stealth Fighter Jet cruising with banking & roaring cyan afterburners
      // 2.5s - 3.85s: 360-deg Aerial Backflip ("la voltereta") + Mid-Air Transformer Unfolding
      // 3.85s - 4.45s: Hero landing crouch & wing lock
      // 4.45s - 7.15s: High-speed Armored Mecha Sprint (torso twist, pumping arms, knee drive, wing flare)
      // 7.15s - 8.0s: Limbs fold back into stealth fighter jet & afterburner take-off
      // -------------------------------------------------------------------
      const cycleDuration = 8.0;
      const cycleTime = this.animTime % cycleDuration;
      const jetMode = this.modelNodes?.jzJetGroup;
      const robotMode = this.modelNodes?.robotGroup;
      const torso = this.modelNodes?.gzTorso;
      const thruster = this.modelNodes?.jetFlame;
      const wL = this.modelNodes?.wingL;
      const wR = this.modelNodes?.wingR;

      if (cycleTime < 2.5) {
        // PHASE 1: SUPERSONIC FIGHTER JET FLIGHT (0.0s - 2.5s)
        if (jetMode) {
          jetMode.visible = true;
          jetMode.scale.set(1, 1, 1);
          jetMode.rotation.x = 0.04 + Math.sin(this.animTime * 4.5) * 0.035;
          jetMode.rotation.z = Math.sin(this.animTime * 2.4) * 0.24;
          jetMode.rotation.y = Math.sin(this.animTime * 2.4) * 0.08;
        }
        if (robotMode) {
          robotMode.visible = false;
        }

        this.modelGroup.rotation.set(0, 0, 0);
        this.group.position.y = this.position.y + 1.85 + Math.sin(this.animTime * 3.8) * 0.22;
      } else if (cycleTime < 3.85) {
        // PHASE 2: AERIAL BACKFLIP ("LA VOLTERETA") + MID-AIR TRANSFORMER UNFOLD (2.5s - 3.85s)
        const flipProgress = (cycleTime - 2.5) / 1.35;
        const flipAngle = flipProgress * Math.PI * 2;
        const loopArc = Math.sin(flipProgress * Math.PI) * 2.45;

        if (flipProgress < 0.52) {
          // 2A: Fighter jet pulls up into high-G backflip loop
          if (jetMode) {
            jetMode.visible = true;
            jetMode.rotation.set(flipAngle, 0, Math.sin(flipProgress * Math.PI * 2) * 0.2);
          }
          if (robotMode) robotMode.visible = false;
          this.modelGroup.rotation.set(0, 0, 0);
        } else {
          // 2B: Mid-air Transformer swap! Limbs, wings & cockpit torso unfold cleanly mid-flip
          const unfoldT = (flipProgress - 0.52) / 0.48;
          const ease = 1 - Math.pow(1 - unfoldT, 3);
          if (jetMode) jetMode.visible = false;
          if (robotMode) {
            robotMode.visible = true;
            robotMode.rotation.set(0, 0, 0);
          }
          this.modelGroup.rotation.x = flipAngle;
          this.modelGroup.rotation.z = Math.sin(flipProgress * Math.PI * 2) * 0.14;
          this.modelGroup.rotation.y = 0;

          if (torso) torso.rotation.set(0, 0, 0);
          if (wL && wR) {
            wL.rotation.y = (1 - ease) * -0.85;
            wR.rotation.y = (1 - ease) * 0.85;
            wL.rotation.z = (1 - ease) * -0.45 + 0.08;
            wR.rotation.z = (1 - ease) * 0.45 - 0.08;
          }
          if (this.modelNodes?.armL && this.modelNodes?.armR) {
            this.modelNodes.armL.rotation.z = (1 - ease) * 1.15 + 0.22;
            this.modelNodes.armR.rotation.z = -((1 - ease) * 1.15 + 0.22);
            this.modelNodes.armL.rotation.x = (1 - ease) * -1.1;
            this.modelNodes.armR.rotation.x = (1 - ease) * -1.1;
          }
          if (this.modelNodes?.legL && this.modelNodes?.legR) {
            this.modelNodes.legL.rotation.x = (1 - ease) * -1.25;
            this.modelNodes.legR.rotation.x = (1 - ease) * -1.15;
          }
          if (thruster) {
            thruster.visible = true;
            thruster.scale.set(1.1, 1.1, 1.35);
          }
        }

        this.group.position.y = this.position.y + 1.85 + loopArc;
      } else if (cycleTime < 4.45) {
        // PHASE 3: HERO LANDING & BATTLE LOCK (3.85s - 4.45s)
        const deployT = (cycleTime - 3.85) / 0.6;
        const smooth = 1 - Math.pow(1 - deployT, 2);

        if (jetMode) jetMode.visible = false;
        if (robotMode) robotMode.visible = true;

        if (thruster) {
          thruster.visible = deployT < 0.78;
          const dim = Math.max(0.12, 1 - deployT);
          thruster.scale.set(dim, dim, dim * 1.15);
        }

        this.modelGroup.rotation.set((1 - smooth) * 0.22, 0, 0);
        this.group.position.y = this.position.y + (1 - smooth) * 1.85;

        if (wL && wR) {
          wL.rotation.set(0, 0, 0.08 * smooth);
          wR.rotation.set(0, 0, -0.08 * smooth);
        }
        if (this.modelNodes?.armL && this.modelNodes?.armR) {
          this.modelNodes.armL.rotation.z = 0.22 - smooth * 0.1;
          this.modelNodes.armR.rotation.z = -0.22 + smooth * 0.1;
          this.modelNodes.armL.rotation.x = Math.sin(deployT * Math.PI) * 0.28;
          this.modelNodes.armR.rotation.x = Math.sin(deployT * Math.PI) * 0.28;
        }
        if (this.modelNodes?.legL && this.modelNodes?.legR) {
          this.modelNodes.legL.rotation.x = Math.sin(deployT * Math.PI) * -0.25;
          this.modelNodes.legR.rotation.x = Math.sin(deployT * Math.PI) * -0.25;
        }
      } else if (cycleTime < 7.15) {
        // PHASE 4: DETAILED ARMORED MECHA SPRINT (4.45s - 7.15s)
        const walkTime = cycleTime - 4.45;
        const walkFreq = 9.5;
        const stride = Math.sin(walkTime * walkFreq);
        const stepImpact = Math.abs(stride);

        if (jetMode) jetMode.visible = false;
        if (robotMode) robotMode.visible = true;
        if (thruster) {
          thruster.visible = true;
          const boost = 0.45 + stepImpact * 0.45;
          thruster.scale.set(0.65, 0.65, boost);
        }

        this.modelGroup.rotation.x = 0.16 + stepImpact * 0.04;
        this.modelGroup.rotation.z = stride * 0.05;
        this.modelGroup.rotation.y = 0;

        if (torso) {
          torso.rotation.y = stride * 0.14;
          torso.rotation.z = -stride * 0.04;
        }
        if (wL && wR) {
          wL.rotation.y = -0.08 + stepImpact * 0.12;
          wR.rotation.y = 0.08 - stepImpact * 0.12;
          wL.rotation.z = 0.06 + stepImpact * 0.06;
          wR.rotation.z = -0.06 - stepImpact * 0.06;
        }

        const footBounce = Math.pow(stepImpact, 1.3) * 0.26;
        this.group.position.y = this.position.y + footBounce;

        if (this.modelNodes?.legL && this.modelNodes?.legR) {
          this.modelNodes.legL.rotation.x = stride * 0.9;
          this.modelNodes.legR.rotation.x = -stride * 0.9;
        }
        if (this.modelNodes?.armL && this.modelNodes?.armR) {
          this.modelNodes.armL.rotation.x = -stride * 0.85;
          this.modelNodes.armR.rotation.x = stride * 0.85;
          this.modelNodes.armL.rotation.z = 0.14;
          this.modelNodes.armR.rotation.z = -0.14;
        }
        if (this.modelNodes?.head) {
          this.modelNodes.head.rotation.y = -stride * 0.08;
          this.modelNodes.head.rotation.x = 0.08;
        }
      } else {
        // PHASE 5: FOLD BACK TO FIGHTER JET & AFTERBURNER TAKE-OFF (7.15s - 8.0s)
        const retractT = (cycleTime - 7.15) / 0.85;
        const smooth = retractT * retractT * (3 - 2 * retractT);

        if (smooth < 0.52) {
          const subT = smooth / 0.52;
          if (jetMode) jetMode.visible = false;
          if (robotMode) robotMode.visible = true;
          if (torso) torso.rotation.set(0, 0, 0);
          if (wL && wR) {
            wL.rotation.y = -subT * 0.85;
            wR.rotation.y = subT * 0.85;
            wL.rotation.z = -subT * 0.45;
            wR.rotation.z = subT * 0.45;
          }
          if (this.modelNodes?.armL && this.modelNodes?.armR) {
            this.modelNodes.armL.rotation.z = 0.14 + subT * 1.05;
            this.modelNodes.armR.rotation.z = -0.14 - subT * 1.05;
            this.modelNodes.armL.rotation.x = -subT * 1.1;
            this.modelNodes.armR.rotation.x = -subT * 1.1;
          }
          if (this.modelNodes?.legL && this.modelNodes?.legR) {
            this.modelNodes.legL.rotation.x = -subT * 1.2;
            this.modelNodes.legR.rotation.x = -subT * 1.2;
          }
          if (thruster) {
            thruster.visible = true;
            thruster.scale.set(0.95, 0.95, 1.35);
          }
          this.modelGroup.rotation.x = -subT * 0.25;
        } else {
          const subT = (smooth - 0.52) / 0.48;
          if (robotMode) robotMode.visible = false;
          if (jetMode) {
            jetMode.visible = true;
            jetMode.rotation.set((1 - subT) * -0.25 + 0.04, 0, 0);
          }
          this.modelGroup.rotation.set(0, 0, 0);
        }

        this.group.position.y = this.position.y + smooth * 1.85;
      }
    } else if (this.type === 'el_toro_pistoloro') {
      // ========================================================
      // EL TORO PISTOLORO (Galloping horse & rider animation)
      // "la animacion de la cinta es solo el tipo montando en un cabayo. el cabayo esta corriendo."
      // ========================================================
      const gallopRate = 10.5;
      const gallop = this.animTime * gallopRate;
      const gallopCycle = Math.sin(gallop);

      // Horse body gallop pitch & dynamic vertical suspension bounce
      const bodyBounce = Math.abs(gallopCycle) * 0.28;
      this.group.position.y = this.position.y + bodyBounce;
      this.modelGroup.rotation.x = gallopCycle * 0.12;
      this.modelGroup.rotation.z = Math.sin(gallop * 0.5) * 0.04;

      // 4 Horse Legs Gallop Articulation (Classic rotary gallop)
      if (this.modelNodes?.horseLegFL) {
        this.modelNodes.horseLegFL.rotation.x = Math.sin(gallop) * 0.72;
      }
      if (this.modelNodes?.horseLegFR) {
        this.modelNodes.horseLegFR.rotation.x = Math.sin(gallop + 0.45) * 0.72;
      }
      if (this.modelNodes?.horseLegBL) {
        this.modelNodes.horseLegBL.rotation.x = Math.sin(gallop + Math.PI) * 0.82;
      }
      if (this.modelNodes?.horseLegBR) {
        this.modelNodes.horseLegBR.rotation.x = Math.sin(gallop + Math.PI + 0.45) * 0.82;
      }

      // Horse Head & Neck dynamic gallop nod
      if (this.modelNodes?.horseHead) {
        this.modelNodes.horseHead.rotation.x = -0.15 + gallopCycle * 0.2;
      }

      // Flowing White Tail swishing in wind
      if (this.modelNodes?.horseTail) {
        this.modelNodes.horseTail.rotation.x = 0.38 + gallopCycle * 0.22;
        this.modelNodes.horseTail.rotation.y = Math.cos(gallop * 0.5) * 0.25;
      }

      // Cowboy riding motion (leans into gallop, hat slightly bobs)
      if (this.modelNodes?.cowboyGroup) {
        this.modelNodes.cowboyGroup.rotation.x = 0.08 + gallopCycle * 0.06;
        this.modelNodes.cowboyGroup.position.y = 2.15 + bodyBounce * 0.15;
      }

      // Red Cape billowing fiercely in the wind stream
      if (this.modelNodes?.capeGroup) {
        this.modelNodes.capeGroup.rotation.x = 0.55 + Math.sin(gallop * 1.4) * 0.22;
        this.modelNodes.capeGroup.rotation.z = Math.cos(gallop * 0.7) * 0.12;
      }

      // Cowboy Left Arm holding reins steady
      if (this.modelNodes?.armL) {
        this.modelNodes.armL.rotation.x = -0.75 + gallopCycle * 0.08;
      }

      // Cowboy Right Arm aiming revolver with subtle recoil / steady aim
      if (this.modelNodes?.armR) {
        this.modelNodes.armR.rotation.x = -1.15 + gallopCycle * 0.1;
        this.modelNodes.armR.rotation.y = -0.18 + Math.cos(gallop * 0.5) * 0.06;
      }

      // Rotate green aura particles
      if (this.modelNodes?.auraParticles) {
        this.modelNodes.auraParticles.rotation.y += delta * 2.5;
      }
    } else if (this.type === 'wreckzilla') {
      // ========================================================
      // WRECKZILLA (Driving & Dual Wrecking Balls Swinging)
      // "la animacion de la cinta es solo que esta pues 'conduciendo' y se mueva las volas demoledoras (hay 2,una alante y otra a tras)"
      // ========================================================
      const driveSpeed = 12.0;
      const rumble = Math.sin(this.animTime * driveSpeed) * 0.025;
      this.modelGroup.rotation.x = rumble;
      this.modelGroup.rotation.z = Math.sin(this.animTime * 6.0) * 0.015;
      this.group.position.y = this.position.y + Math.abs(rumble) * 0.8;

      // Front wrecking ball swings with heavy momentum
      if (this.modelNodes?.wreckingBallFront) {
        this.modelNodes.wreckingBallFront.rotation.x = Math.sin(this.animTime * 4.5) * 0.52;
        this.modelNodes.wreckingBallFront.rotation.z = Math.cos(this.animTime * 2.2) * 0.14;
      }

      // Rear wrecking ball counter-swings with heavy momentum
      if (this.modelNodes?.wreckingBallBack) {
        this.modelNodes.wreckingBallBack.rotation.x = -Math.sin(this.animTime * 4.5 + 0.8) * 0.52;
        this.modelNodes.wreckingBallBack.rotation.z = -Math.cos(this.animTime * 2.2) * 0.14;
      }

      // Lower jaw chomps and gnaws
      if (this.modelNodes?.jaw) {
        this.modelNodes.jaw.rotation.x = Math.sin(this.animTime * 4.2) * 0.22;
      }

      // Rotate red aura particles
      if (this.modelNodes?.auraParticles) {
        this.modelNodes.auraParticles.rotation.y += delta * 2.0;
      }
    } else if (this.type === 'vulkarion') {
      // ========================================================
      // VULKARION (Three-Headed Dragon walking, dipping heads & breathing fire every 2s)
      // "que se este moviendo y se mueva las cabezas (como que agachen la cabeza) y suelten fuego. (cada 2s)"
      // ========================================================
      const walkRate = 6.0;
      const stride = Math.sin(this.animTime * walkRate);

      // Dragon heavy prowling gait
      this.modelGroup.rotation.x = 0.04 + Math.abs(stride) * 0.025;
      this.modelGroup.rotation.z = stride * 0.03;
      this.group.position.y = this.position.y + Math.abs(stride) * 0.12;

      // 4 Dragon Legs Walking Alternation
      if (this.modelNodes?.legFL && this.modelNodes?.legFR && this.modelNodes?.legBL && this.modelNodes?.legBR) {
        this.modelNodes.legFL.rotation.x = stride * 0.45;
        this.modelNodes.legFR.rotation.x = -stride * 0.45;
        this.modelNodes.legBL.rotation.x = -stride * 0.45;
        this.modelNodes.legBR.rotation.x = stride * 0.45;
      }

      // Volcanic Spiky Tail slow counterbalance sway
      if (this.modelNodes?.tailFin) {
        this.modelNodes.tailFin.rotation.y = Math.sin(this.animTime * 3.0) * 0.35;
      }

      // 2-SECOND FIRE CYCLE:
      const cycle = (this.animTime % 2.0);
      const isFiring = cycle >= 1.1 && cycle <= 1.85; // Fires for 0.75 seconds every 2s!
      const firePhaseProgress = isFiring ? (cycle - 1.1) / 0.75 : 0; // 0 to 1 during fire

      // Head dipping / agachar la cabeza when releasing flames
      const dipAngle = isFiring ? Math.sin(firePhaseProgress * Math.PI) * 0.42 : 0;

      // Animate Center Dragon Head
      if (this.modelNodes?.dragonHeadC) {
        this.modelNodes.dragonHeadC.rotation.x = dipAngle + Math.sin(this.animTime * 3.5) * 0.08;
        this.modelNodes.dragonHeadC.rotation.y = Math.sin(this.animTime * 1.8) * 0.12;
      }

      // Animate Left Dragon Head
      if (this.modelNodes?.dragonHeadL) {
        this.modelNodes.dragonHeadL.rotation.x = dipAngle * 0.9 + Math.sin(this.animTime * 3.2 + 0.5) * 0.08;
        this.modelNodes.dragonHeadL.rotation.y = 0.25 + Math.sin(this.animTime * 2.1) * 0.14;
      }

      // Animate Right Dragon Head
      if (this.modelNodes?.dragonHeadR) {
        this.modelNodes.dragonHeadR.rotation.x = dipAngle * 0.9 + Math.sin(this.animTime * 3.2 - 0.5) * 0.08;
        this.modelNodes.dragonHeadR.rotation.y = -0.25 - Math.sin(this.animTime * 2.1) * 0.14;
      }

      // Unleash Fire Emitters from all 3 heads
      if (this.modelNodes?.fireEmitters) {
        const flameScale = isFiring ? Math.sin(firePhaseProgress * Math.PI) * 1.5 : 0.001;
        for (const emitter of this.modelNodes.fireEmitters) {
          emitter.visible = isFiring;
          emitter.scale.set(flameScale, flameScale, flameScale * 1.25);
          if (isFiring) {
            emitter.rotation.z = Math.sin(this.animTime * 25.0) * 0.2;
          }
        }
      }

      // Rotate red aura particles
      if (this.modelNodes?.auraParticles) {
        this.modelNodes.auraParticles.rotation.y += delta * 2.2;
      }
    } else if (this.type === 'strawberry_elephant') {
      // ========================================================
      // STRAWBERRY ELEPHANT (Happy Walking Gait on Conveyor)
      // "que la animacion sea el strawberry elefant andando normal feliz"
      // ========================================================
      const walkRate = 5.2;
      const stride = Math.sin(this.animTime * walkRate);

      // Cheerful bouncy body motion
      this.modelGroup.rotation.z = Math.sin(this.animTime * walkRate * 0.5) * 0.035;
      this.modelGroup.rotation.x = Math.sin(this.animTime * walkRate) * 0.025;
      this.group.position.y = this.position.y + Math.abs(stride) * 0.15;

      // 4 Legs Happy Walking Alternation
      if (this.modelNodes?.legFL && this.modelNodes?.legFR && this.modelNodes?.legBL && this.modelNodes?.legBR) {
        this.modelNodes.legFL.rotation.x = stride * 0.45;
        this.modelNodes.legFR.rotation.x = -stride * 0.45;
        this.modelNodes.legBL.rotation.x = -stride * 0.45;
        this.modelNodes.legBR.rotation.x = stride * 0.45;
      }

      // Happy Trunk curling and swaying cheerfully
      if (this.modelNodes?.trunk) {
        this.modelNodes.trunk.rotation.x = -0.22 + Math.sin(this.animTime * 3.6) * 0.32;
        this.modelNodes.trunk.rotation.y = Math.cos(this.animTime * 2.4) * 0.16;
      }

      // Cheerful Elephant Ears fanning with breeze
      if (this.modelNodes?.earL && this.modelNodes?.earR) {
        this.modelNodes.earL.rotation.y = Math.sin(this.animTime * 4.2) * 0.22;
        this.modelNodes.earR.rotation.y = -Math.sin(this.animTime * 4.2) * 0.22;
      }

      // Tail happy wag
      if (this.modelNodes?.tailFin) {
        this.modelNodes.tailFin.rotation.y = Math.sin(this.animTime * 4.5) * 0.35;
      }

      // Strawberry Sparkle Aura rotation
      if (this.modelNodes?.auraParticles) {
        this.modelNodes.auraParticles.rotation.y += delta * 1.8;
      }
    } else if (this.type === 'la_grande_combinacion') {
      // La Grande Combinacion: Lively swagger walk on conveyor belt
      const stride = Math.sin(this.animTime * animRate * 1.1) * 0.52;
      const hop = Math.abs(Math.sin(this.animTime * animRate * 1.1)) * 0.22;
      this.group.position.y = this.position.y + hop;

      // Blue sneaker leg & waffle leg alternate stride
      if (this.modelNodes?.legFL && this.modelNodes?.legFR) {
        this.modelNodes.legFL.rotation.x = stride;
        this.modelNodes.legFR.rotation.x = -stride;
      }

      // Waffle paddle arm swings with stride
      if (this.modelNodes?.armR) {
        this.modelNodes.armR.rotation.x = -stride * 0.45;
      }

      // Shark body swims gently
      if (this.modelNodes?.armL) {
        this.modelNodes.armL.rotation.y = Math.sin(this.animTime * 3.0) * 0.1;
      }

      // Secret purple aura particles rotate
      if (this.modelNodes?.auraParticles) {
        this.modelNodes.auraParticles.rotation.y += delta * 2.0;
      }
    } else if (this.type === 'il_chancle_di_mama') {
      // ========================================================
      // IL CHANCLE DI MAMA (Bouncing Chancla with Gravity Physics)
      // "la animacion es solo como que camina pero saltando (con efecto de gravedad)"
      // ========================================================
      const hopFreq = 7.2;
      const cycle = (this.animTime * hopFreq) % Math.PI;
      const hopHeight = Math.sin(cycle) * 1.65; // Parabolic jump arc with gravity
      this.group.position.y = this.position.y + Math.max(0, hopHeight);

      // Pitch tilt: tilts backwards as it launches, levels out at apex, tilts forward as it falls
      const v = Math.cos(cycle);
      this.modelGroup.rotation.x = -v * 0.35;
      this.modelGroup.rotation.z = Math.sin(this.animTime * hopFreq * 0.5) * 0.08;

      // Slap & squish impact on landing
      if (hopHeight < 0.18) {
        const squish = 1.0 - (0.18 - hopHeight) * 1.2;
        this.modelGroup.scale.set(1.12, Math.max(0.72, squish), 1.12);
      } else {
        this.modelGroup.scale.set(1.0, 1.0, 1.0);
      }

      // Eyes looking lively and wiggling
      if (this.modelNodes?.eyesGroup) {
        this.modelNodes.eyesGroup.rotation.y = Math.sin(this.animTime * 3.5) * 0.15;
        this.modelNodes.eyesGroup.rotation.x = Math.sin(this.animTime * 2.0) * 0.1;
      }

      // Rotate God aura
      if (this.modelNodes?.auraParticles) {
        this.modelNodes.auraParticles.rotation.y += delta * 2.4;
      }
    } else if (this.type === 'las_vacas_saturno_saturnitas') {
      // ========================================================
      // LAS VACAS SATURNO SATURNITAS (Duo Voxel Cows Trotting with Rotating Saturn Rings)
      // ========================================================
      const trot = Math.sin(this.animTime * 8.0);
      this.group.position.y = this.position.y + Math.abs(trot) * 0.18;

      // 4 blocky legs trotting back and forth
      if (this.modelNodes?.legFL && this.modelNodes?.legFR && this.modelNodes?.legBL && this.modelNodes?.legBR) {
        this.modelNodes.legFL.rotation.x = trot * 0.55;
        this.modelNodes.legFR.rotation.x = -trot * 0.55;
        this.modelNodes.legBL.rotation.x = -trot * 0.55;
        this.modelNodes.legBR.rotation.x = trot * 0.55;
      }

      // Saturn planetary rings rotating gently
      if (this.modelNodes?.saturnRing) {
        this.modelNodes.saturnRing.rotation.z += delta * 1.5;
      }
      if (this.modelNodes?.saturnRing2) {
        this.modelNodes.saturnRing2.rotation.z -= delta * 1.5;
      }

      // Gentle synchronized head/torso bobs
      if (this.modelNodes?.cow1 && this.modelNodes?.cow2) {
        this.modelNodes.cow1.rotation.y = Math.sin(this.animTime * 2.5) * 0.08;
        this.modelNodes.cow2.rotation.y = -Math.sin(this.animTime * 2.5) * 0.08;
        this.modelNodes.cow1.rotation.z = trot * 0.04;
        this.modelNodes.cow2.rotation.z = -trot * 0.04;
      }

      // Rotate celestial aura
      if (this.modelNodes?.auraParticles) {
        this.modelNodes.auraParticles.rotation.y += delta * 2.2;
      }
    } else if (this.type === 'blabla_car') {
      // ========================================================
      // BLABLA CAR (7s Cycle: 3s looking around -> 4s mouth open + "¡BLA BLA!" bubble)
      // "la animacion basicamente es como que primero este mirando a todos lados (3s)
      // y despues se abre la boca y sale un texto diciendo ¡BLA BlA! (4s)
      // y se quite el texto y se cierre la boca"
      // ========================================================
      const cycle = this.animTime % 7.0;
      const nodes = this.modelNodes;
      if (nodes) {
        // Continuous rolling of 4 rubber wheels
        if (nodes.blablaWheels) {
          for (const w of nodes.blablaWheels) {
            w.rotation.x += delta * 6.5;
          }
        }

        if (cycle < 3.0) {
          // --- PHASE 1: 3 SECONDS LOOKING AROUND ---
          // Mouth snaps shut
          if (nodes.blablaMouth) {
            nodes.blablaMouth.rotation.x = THREE.MathUtils.lerp(nodes.blablaMouth.rotation.x, 0, delta * 12);
          }
          // Speech bubble hidden
          if (nodes.blablaBubble) {
            nodes.blablaBubble.scale.set(0.001, 0.001, 0.001);
          }
          // Eyes 👀 scanning left, right, up
          if (nodes.blablaEyeL && nodes.blablaEyeR) {
            let targetLookX = 0;
            let targetLookY = 0;
            if (cycle < 1.0) {
              // Looking left (0s - 1s)
              targetLookX = -0.16;
              targetLookY = 0.04;
            } else if (cycle < 2.0) {
              // Looking right (1s - 2s)
              targetLookX = 0.16;
              targetLookY = -0.02;
            } else {
              // Looking up & center (2s - 3s)
              targetLookX = 0;
              targetLookY = 0.12;
            }
            nodes.blablaEyeL.position.x = THREE.MathUtils.lerp(nodes.blablaEyeL.position.x, targetLookX, delta * 10);
            nodes.blablaEyeL.position.y = THREE.MathUtils.lerp(nodes.blablaEyeL.position.y, targetLookY, delta * 10);
            nodes.blablaEyeR.position.x = THREE.MathUtils.lerp(nodes.blablaEyeR.position.x, targetLookX, delta * 10);
            nodes.blablaEyeR.position.y = THREE.MathUtils.lerp(nodes.blablaEyeR.position.y, targetLookY, delta * 10);
          }
          // Gentle chassis idling roll
          this.modelGroup.position.y = Math.sin(this.animTime * 4.0) * 0.04;
          this.modelGroup.rotation.z = Math.sin(this.animTime * 2.5) * 0.02;
          this.modelGroup.rotation.x = 0;
        } else {
          // --- PHASE 2: 4 SECONDS MOUTH OPEN + SPEECH BUBBLE "¡BLA BLA!" ---
          const speakTime = cycle - 3.0; // 0.0 to 4.0 seconds
          // Mouth opening wide and excitedly chattering
          if (nodes.blablaMouth) {
            const openTransition = speakTime < 0.25 ? (speakTime / 0.25) : speakTime > 3.7 ? (4.0 - speakTime) / 0.3 : 1.0;
            const chatter = Math.sin(speakTime * 14.0) * 0.12;
            nodes.blablaMouth.rotation.x = (0.52 + chatter) * openTransition;
          }
          // Speech bubble pop out with comic elastic wobble, then fades out at the end
          if (nodes.blablaBubble) {
            const popIn = speakTime < 0.25 ? (speakTime / 0.25) : speakTime > 3.7 ? (4.0 - speakTime) / 0.3 : 1.0;
            const wobble = 1.0 + Math.sin(speakTime * 12.0) * 0.08;
            const s = Math.max(0.001, popIn * wobble);
            nodes.blablaBubble.scale.set(s * 4.2, s * 2.1, 1.0);
          }
          // Eyes centered and dilated forward excitedly
          if (nodes.blablaEyeL && nodes.blablaEyeR) {
            nodes.blablaEyeL.position.x = THREE.MathUtils.lerp(nodes.blablaEyeL.position.x, 0, delta * 12);
            nodes.blablaEyeL.position.y = THREE.MathUtils.lerp(nodes.blablaEyeL.position.y, 0, delta * 12);
            nodes.blablaEyeR.position.x = THREE.MathUtils.lerp(nodes.blablaEyeR.position.x, 0, delta * 12);
            nodes.blablaEyeR.position.y = THREE.MathUtils.lerp(nodes.blablaEyeR.position.y, 0, delta * 12);
          }
          // Car revving excitement vibration & bounce
          this.modelGroup.position.y = Math.abs(Math.sin(speakTime * 14.0)) * 0.12;
          this.modelGroup.rotation.x = Math.sin(speakTime * 14.0) * 0.03;
        }

        if (nodes.auraParticles) {
          nodes.auraParticles.rotation.y += delta * 2.2;
        }
      }
    } else if (this.type === 'la_correa_di_papa') {
      // Leather belt whip-cracking and slithering jump
      const hop = Math.abs(Math.sin(this.animTime * 6.5)) * 0.28;
      this.group.position.y = this.position.y + hop;
      const nodes = this.modelNodes;
      if (nodes) {
        if (nodes.correaTail) {
          nodes.correaTail.rotation.z = Math.sin(this.animTime * 12.0) * 0.65;
          nodes.correaTail.rotation.x = Math.cos(this.animTime * 8.0) * 0.45;
        }
        if (nodes.correaEyes) {
          nodes.correaEyes.position.y = 1.45 + Math.sin(this.animTime * 6.5) * 0.08;
          nodes.correaEyes.rotation.z = Math.sin(this.animTime * 5.0) * 0.08;
        }
        if (nodes.auraParticles) {
          nodes.auraParticles.rotation.y += delta * 2.2;
        }
      }
    } else if (this.type === 'rodelo_dona') {
      // Spinning delicious donut
      const hover = Math.sin(this.animTime * 3.5) * 0.18;
      this.group.position.y = this.position.y + 0.2 + hover;
      const nodes = this.modelNodes;
      if (nodes) {
        if (nodes.donutMesh) {
          nodes.donutMesh.rotation.z += delta * 4.5; // Constantly spinning around center
          nodes.donutMesh.rotation.y = Math.sin(this.animTime * 1.8) * 0.22;
        }
        if (nodes.auraParticles) {
          nodes.auraParticles.rotation.y += delta * 2.4;
        }
      }
    } else if (this.type === 'el_castigo_combinacion') {
      // Dual parental discipline combo: Chancla + Correa swirling together
      const pulse = Math.abs(Math.sin(this.animTime * 5.5)) * 0.25;
      this.group.position.y = this.position.y + pulse;
      const nodes = this.modelNodes;
      if (nodes) {
        // Chancla stomping and swaying
        if (nodes.castigoChancla) {
          nodes.castigoChancla.rotation.z = Math.sin(this.animTime * 6.0) * 0.35;
          nodes.castigoChancla.position.y = 1.25 + Math.abs(Math.sin(this.animTime * 6.0)) * 0.3;
        }
        // Correa whipping and snapping
        if (nodes.castigoCorrea) {
          nodes.castigoCorrea.rotation.z = -Math.sin(this.animTime * 7.0) * 0.35;
          nodes.castigoCorrea.rotation.x = Math.sin(this.animTime * 10.0) * 0.25;
        }
        if (nodes.auraParticles) {
          nodes.auraParticles.rotation.y += delta * 3.0;
        }
      }
    } else if (this.type === 'toc_toc_sahur') {
      // Two-Faced Door: knocks ("toc toc") and flips 180 degrees between Happy and Angry faces!
      const cycle = this.animTime % 6.0;
      const nodes = this.modelNodes;
      if (nodes) {
        if (nodes.doorKnocker) {
          // Knocks "toc toc" when near the beginning of cycle
          if (cycle < 1.2) {
            nodes.doorKnocker.rotation.x = Math.abs(Math.sin(cycle * 16.0)) * 0.55;
          } else {
            nodes.doorKnocker.rotation.x = 0;
          }
        }
        if (nodes.doorPanel) {
          // Flips around 180 degrees at cycle 2.5s - 3.2s, and back at 5.3s - 6.0s
          if (cycle < 2.5) {
            // Front face (Happy)
            nodes.doorPanel.rotation.y = THREE.MathUtils.lerp(nodes.doorPanel.rotation.y, 0, delta * 10);
            this.group.position.y = this.position.y + Math.abs(Math.sin(this.animTime * 4.0)) * 0.08;
          } else if (cycle < 3.2) {
            // Smooth flip to 180 deg
            const progress = (cycle - 2.5) / 0.7;
            nodes.doorPanel.rotation.y = progress * Math.PI;
            this.group.position.y = this.position.y + Math.sin(progress * Math.PI) * 0.35;
          } else if (cycle < 5.3) {
            // Back face (Angry!) - shaking furiously
            nodes.doorPanel.rotation.y = THREE.MathUtils.lerp(nodes.doorPanel.rotation.y, Math.PI, delta * 10);
            const angryRumble = Math.sin(this.animTime * 24.0) * 0.04;
            this.group.position.y = this.position.y + Math.abs(Math.sin(this.animTime * 6.0)) * 0.12;
            this.modelGroup.rotation.z = angryRumble;
          } else {
            // Smooth flip back to 0 deg
            const progress = (cycle - 5.3) / 0.7;
            nodes.doorPanel.rotation.y = Math.PI + progress * Math.PI;
            this.modelGroup.rotation.z = 0;
            this.group.position.y = this.position.y + Math.sin(progress * Math.PI) * 0.35;
          }
        }
        if (nodes.auraParticles) {
          nodes.auraParticles.rotation.y += delta * 2.2;
        }
      }
    } else if (this.type === 'din_gori_gorgoni') {
      // Heavy military gong demon stomping & aiming dual bazookas
      const stomp = Math.abs(Math.sin(this.animTime * 4.5)) * 0.14;
      this.group.position.y = this.position.y + stomp;
      const nodes = this.modelNodes;
      if (nodes) {
        if (nodes.legFL && nodes.legFR) {
          const stride = Math.sin(this.animTime * 4.5) * 0.35;
          nodes.legFL.rotation.x = stride;
          nodes.legFR.rotation.x = -stride;
        }
        if (nodes.armL && nodes.armR) {
          nodes.armL.rotation.x = Math.sin(this.animTime * 4.5) * 0.16;
          nodes.armR.rotation.x = -Math.sin(this.animTime * 4.5) * 0.16;
          nodes.armL.rotation.z = Math.sin(this.animTime * 2.2) * 0.04;
          nodes.armR.rotation.z = -Math.sin(this.animTime * 2.2) * 0.04;
        }
        if (nodes.auraParticles) {
          nodes.auraParticles.rotation.y += delta * 2.8;
        }
      }
    } else if (this.type === 'timer_octopusi') {
      // Gliding tentacle march & spinning chronometer gears/hands
      const glide = Math.abs(Math.sin(this.animTime * 4.0)) * 0.18;
      this.group.position.y = this.position.y + glide;
      const nodes = this.modelNodes;
      if (nodes) {
        if (nodes.clockSecondHand) nodes.clockSecondHand.rotation.z = -this.animTime * 2.4;
        if (nodes.clockMinuteHand) nodes.clockMinuteHand.rotation.z = -this.animTime * 0.5;
        if (nodes.clockHourHand) nodes.clockHourHand.rotation.z = -this.animTime * 0.12;
        if (nodes.clockGears) {
          nodes.clockGears.forEach((g, idx) => {
            g.rotation.y += delta * (idx % 2 === 0 ? 2.5 : -2.5);
          });
        }
        if (nodes.bellHammer) {
          nodes.bellHammer.rotation.z = Math.sin(this.animTime * 28.0) * 0.35;
        }
        if (nodes.octoTentacles) {
          nodes.octoTentacles.forEach((tentacle, idx) => {
            const phase = this.animTime * 4.5 + idx * 0.78;
            tentacle.rotation.x = Math.sin(phase) * 0.24;
            tentacle.rotation.z = Math.cos(phase * 0.9) * 0.12;
          });
        }
        if (nodes.auraParticles) {
          nodes.auraParticles.rotation.y += delta * 2.6;
        }
      }
    } else if (this.type === 'super_cannone') {
      // Conveyor Walk: 3 front legs stomping, 2 rear spiked cart wheels rolling, 3 heads moving up/down differently, firing bombs from mouths!
      const walkBounce = Math.abs(Math.sin(this.animTime * 4.8)) * 0.14;
      this.group.position.y = this.position.y + walkBounce;
      const nodes = this.modelNodes;
      if (nodes) {
        if (nodes.scLegs && nodes.scLegs.length === 3) {
          nodes.scLegs[0].rotation.x = Math.sin(this.animTime * 4.8) * 0.42;
          nodes.scLegs[1].rotation.x = Math.sin(this.animTime * 4.8 + Math.PI) * 0.42;
          nodes.scLegs[2].rotation.x = Math.sin(this.animTime * 4.8 + 0.35) * 0.42;
        }
        if (nodes.scWheels && nodes.scWheels.length > 0) {
          nodes.scWheels.forEach((wheel) => {
            wheel.rotation.x += delta * 6.0;
          });
        }

        // Staggered mouth cannon firing cycle while walking (3.6s -> 1 shot every 1.2s alternating heads 0, 1, 2)
        const fireCycle = this.animTime % 3.6;
        const headBaseY = [2.62, 2.54, 2.62];
        const headBobSpeeds = [5.2, 3.7, 6.4];
        const headBobPhases = [0.0, 2.1, 4.0];

        if (nodes.scHeads && nodes.scHeads.length === 3) {
          for (let i = 0; i < 3; i++) {
            const bob = Math.sin(this.animTime * headBobSpeeds[i] + headBobPhases[i]) * 0.24;
            const winStart = i * 1.2;
            let fireProgress = -1;
            if (fireCycle >= winStart && fireCycle < winStart + 0.85) {
              fireProgress = (fireCycle - winStart) / 0.85;
            }
            const flashVal =
              fireProgress >= 0 && fireProgress < 0.28
                ? Math.sin((fireProgress / 0.28) * Math.PI)
                : 0;

            nodes.scHeads[i].position.y = headBaseY[i] + bob;
            nodes.scHeads[i].rotation.x = -flashVal * 0.22;

            if (nodes.scFlashes && nodes.scFlashes[i]) {
              nodes.scFlashes[i].visible = flashVal > 0.08;
              const fs = 0.65 + flashVal * 1.1;
              nodes.scFlashes[i].scale.set(fs, fs, fs * 1.35);
            }
            if (nodes.scBombs && nodes.scBombs[i]) {
              const showBomb = fireProgress >= 0.02 && fireProgress < 0.95;
              nodes.scBombs[i].visible = showBomb;
              if (showBomb) {
                nodes.scBombs[i].position.z = 0.82 + fireProgress * 4.2;
                nodes.scBombs[i].position.y = Math.sin(fireProgress * Math.PI) * 0.28 - fireProgress * 0.12;
                nodes.scBombs[i].rotation.x += delta * 9.0;
              }
            }
          }
        }

        if (nodes.auraParticles) {
          nodes.auraParticles.rotation.y += delta * 2.8;
        }
      }
    } else if (this.type === 'six_seven') {
      // Six-Seven Groove Animation!
      const sway = Math.sin(this.animTime * animRate) * 0.18;
      const bounce = Math.abs(Math.sin(this.animTime * animRate)) * 0.35;
      this.group.position.y = this.position.y + bounce;

      // Tilting numbers
      if (this.number6Group) {
        this.number6Group.rotation.z = sway * 1.3;
        this.number6Group.position.y = 1.6 + Math.sin(this.animTime * animRate) * 0.12;
      }
      if (this.number7Group) {
        this.number7Group.rotation.z = -sway * 1.3;
        this.number7Group.position.y = 1.6 - Math.sin(this.animTime * animRate) * 0.12;
      }

      // Arms swinging
      if (this.rightArmGroup) {
        this.rightArmGroup.rotation.z = -0.3 + Math.sin(this.animTime * animRate * 1.4) * 0.45;
        this.rightArmGroup.rotation.x = Math.cos(this.animTime * animRate) * 0.4;
      }
      if (this.leftArmGroup) {
        this.leftArmGroup.rotation.z = 0.3 - Math.sin(this.animTime * animRate * 1.4) * 0.45;
        this.leftArmGroup.rotation.x = -Math.cos(this.animTime * animRate) * 0.4;
      }

      // Legs pumping
      if (this.leftLegMesh) {
        this.leftLegMesh.rotation.x = Math.sin(this.animTime * animRate) * 0.5;
      }
      if (this.rightLegMesh) {
        this.rightLegMesh.rotation.x = -Math.sin(this.animTime * animRate) * 0.5;
      }
    } else {
      // Coconut lively waddle & hop
      const hop = Math.abs(Math.sin(this.animTime * animRate)) * 0.32;
      this.group.position.y = this.position.y + hop;

      const wobble = Math.sin(this.animTime * animRate) * 0.2;
      if (this.coconutBodyMesh) {
        this.coconutBodyMesh.rotation.z = wobble;
        // Subtle squash and stretch
        const squish = 1.0 + Math.sin(this.animTime * animRate * 2) * 0.06;
        this.coconutBodyMesh.scale.set(1.0 / Math.sqrt(squish), 1.15 * squish, 1.0 / Math.sqrt(squish));
      }
      if (this.coconutLeavesGroup) {
        this.coconutLeavesGroup.rotation.z = wobble * 1.4;
        this.coconutLeavesGroup.rotation.x = Math.sin(this.animTime * animRate * 1.2) * 0.15;
      }
    }

    return true;
  }

  public dispose() {
    this.isCollected = true;
    if (this.group.parent) {
      this.group.parent.remove(this.group);
    }
  }
}
