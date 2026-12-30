import type { Lang, Text } from './zones';

/** Pure assembly rules: no React or Three.js here. */
export type V3 = [number, number, number];
export interface Part { id: string; name: Text; spots: string[]; needs: string[]; size: [number, number]; reject?: Text; }
export interface Socket { open: boolean; turn: number; }
export const required = () => parts.filter((x) => !x.reject);
const keyed: Record<string, Text> = {
  eps8: { en: 'CPU (EPS) and PCIe 8-pin plugs look alike but are keyed and wired differently. Never force them.', az: 'CPU (EPS) və PCIe 8 pinli fişlər oxşardır, amma açarı və naqilləri fərqlidir. Zorla taxmayın.' },
  gpupwr: { en: 'The PCIe plug goes only into the graphics card. It is not the CPU (EPS) plug.', az: 'PCIe fişi yalnız videokarta taxılır. Bu, CPU (EPS) fişi deyil.' },
};
export type Installed = Record<string, string>; // part id -> spot id

export const spots: Record<string, V3> = {
  board: [0, 0, 0], case: [3.5, -0.6, 2.5], socket: [-1.2, 0.6, -7.5], top: [-1.2, 1.1, -7.5],
  A1: [5.7, 1.1, -7.2], A2: [6.8, 1.1, -7.2], B1: [7.9, 1.1, -7.2], B2: [9, 1.1, -7.2],
  m2: [-2.5, 0.5, -1.4], pcie: [-3.6, 1.3, 2], psu: [-6, -0.4, 19.5], ssd: [17.5, -0.4, 2], hdd: [17.5, -0.4, 11], fans: [20.5, -0.4, -7],
  atx24: [11.2, 1.6, -6], eps8: [-6.4, 1.6, -14.2], gpupwr: [0.5, 9, 2], satadata_ssd: [12.5, 0.65, 6], satadata_hdd: [12.5, 0.65, 8.4], satapwr_ssd: [15, 0.1, 3.6], satapwr_hdd: [14.5, 0.5, 12.5],
};
const p = (id: string, en: string, az: string, needs: string[], size: [number, number], at: string[] = [id]): Part => ({ id, name: { en, az }, needs, size, spots: at });
const ramSlots = ['A1', 'A2', 'B1', 'B2'];

export const parts: Part[] = [
  p('board', 'Motherboard', 'Ana plata', [], [24, 30]),
  p('cpu', 'CPU (AM5)', 'Prosessor (AM5)', ['board'], [5, 5], ['socket']),
  p('paste', 'Thermal paste', 'Termopasta', ['cpu'], [3, 3], ['top']),
  p('cooler', 'CPU cooler', 'CPU soyuducusu', ['paste'], [6, 6], ['top']),
  p('ram1', 'RAM stick 1 (DDR5)', 'RAM 1 (DDR5)', ['board'], [0.9, 13], ramSlots),
  p('ram2', 'RAM stick 2 (DDR5)', 'RAM 2 (DDR5)', ['board'], [0.9, 13], ramSlots),
  p('m2', 'M.2 NVMe SSD', 'M.2 NVMe SSD', ['board'], [8, 2.2]),
  p('gpu', 'Graphics card', 'Videokart', ['board'], [20, 2.4], ['pcie']),
  p('case', 'Case', 'Korpus', ['board'], [30, 36]),
  p('psu', 'Power supply', 'Qida bloku', ['case'], [14, 6]),
  p('ssd', 'SATA SSD', 'SATA SSD', ['case'], [5, 7]),
  p('hdd', 'Hard drive', 'Sərt disk (HDD)', ['case'], [6, 9]),
  p('fans', 'Case fans', 'Korpus ventilyatorları', ['case'], [2, 14]),
  p('atx24', '24-pin ATX cable', '24 pinli ATX kabeli', ['psu'], [2, 6]),
  p('eps8', '8-pin CPU cable', '8 pinli CPU kabeli', ['psu'], [3, 2]),
  p('gpupwr', 'PCIe power cable', 'PCIe qida kabeli', ['psu', 'gpu'], [3, 2]),
  p('satadata_ssd', 'SATA data → SSD', 'SATA data → SSD', ['ssd'], [2, 1.2]),
  p('satadata_hdd', 'SATA data → HDD', 'SATA data → HDD', ['hdd'], [2, 1.2]),
  p('satapwr_ssd', 'SATA power → SSD', 'SATA qida → SSD', ['psu', 'ssd'], [1.6, 2]),
  p('satapwr_hdd', 'SATA power → HDD', 'SATA qida → HDD', ['psu', 'hdd'], [1.6, 2]),
  { ...p('intel', 'Intel CPU (LGA1700)', 'Intel prosessor (LGA1700)', ['board'], [5, 5], ['socket']), reject: { en: 'An LGA1700 CPU cannot go into an AM5 socket: size, notches and contacts differ. Forcing it destroys the pins.', az: 'LGA1700 prosessoru AM5 soketinə oturmur: ölçü, kəsiklər və kontaktlar fərqlidir. Zorla taxmaq pinləri sıradan çıxarır.' } },
  { ...p('ddr4', 'RAM stick (DDR4)', 'RAM (DDR4)', ['board'], [0.9, 13], ramSlots), reject: { en: 'DDR4 does not fit DDR5 slots: the notch is in a different place.', az: 'DDR4 DDR5 yuvasına oturmur: kəsik başqa yerdədir.' } },
];
export const byId = (id: string) => parts.find((x) => x.id === id)!;
const met = (need: string, have: Installed) => need.split('|').some((id) => id in have);
const names = (need: string, lang: Lang) => need.split('|').map((id) => byId(id).name[lang]).join(' / ');

export interface Result { ok: boolean; have: Installed; message: Text; }
const say = (ok: boolean, have: Installed, fn: (l: Lang) => [string, string]): Result => ({ ok, have, message: { en: fn('en')[0], az: fn('az')[1] } });

export function lever(have: Installed, socket: Socket): { socket: Socket; message: Text } {
  if (!('board' in have)) return { socket, message: { en: 'Install the motherboard first.', az: 'Əvvəlcə ana platanı quraşdırın.' } };
  if ('paste' in have) return { socket, message: { en: 'Remove the cooler and paste first.', az: 'Əvvəlcə soyuducunu və pastanı çıxarın.' } };
  return { socket: { ...socket, open: !socket.open }, message: socket.open ? { en: 'Socket lever closed.', az: 'Soketin qolu bağlandı.' } : { en: 'Socket open. Do not touch the pins.', az: 'Soket açıldı. Pinlərə toxunmayın.' } };
}

export function install(have: Installed, id: string, spot: string, socket: Socket): Result {
  const part = byId(id), name = (l: Lang) => part.name[l];
  if (!part.spots.includes(spot) && keyed[id]) return say(false, have, (l) => [keyed[id][l], keyed[id][l]]);
  if (!part.spots.includes(spot)) return say(false, have, (l) => [`${name(l)} does not fit there.`, `${name(l)} ora oturmur.`]);
  if (id.startsWith('ram') && Object.entries(have).some(([other, s]) => other.startsWith('ram') && s === spot)) return say(false, have, () => ['That slot is already used.', 'Bu yuva artıq doludur.']);
  const missing = part.needs.find((n) => !met(n, have));
  if (missing) return say(false, have, (l) => [`Install first: ${names(missing, l)}.`, `Əvvəlcə quraşdırın: ${names(missing, l)}.`]);
  if (part.reject) return say(false, have, (l) => [part.reject![l], part.reject![l]]);
  if (id === 'cpu' && !socket.open) return say(false, have, () => ['Open the socket lever first.', 'Əvvəlcə soketin qolunu açın.']);
  if (id === 'cpu' && socket.turn !== 0) return say(false, have, () => ['Wrong orientation: the gold triangle on the CPU must match the one on the board (bottom left). A turned CPU bends pins and can burn the board.', 'İstiqamət səhvdir: CPU-dakı qızılı üçbucaq platadakı ilə (sol aşağı) üst-üstə düşməlidir. Tərs CPU pinləri əyir və platanı yandıra bilər.']);
  if (id === 'paste' && socket.open) return say(false, have, () => ['Close the socket lever first, so the CPU is held down.', 'Əvvəlcə soketin qolunu bağlayın ki, CPU sabitlənsin.']);
  const next = { ...have, [id]: spot };
  const ram = [next.ram1, next.ram2].filter(Boolean).sort().join();
  if (id.startsWith('ram') && ram.length > 2 && ram !== 'A2,B2') return say(true, next, () => ['Installed, but for dual channel use A2 and B2.', 'Quraşdırıldı, amma dual channel üçün A2 və B2 istifadə edin.']);
  return say(true, next, (l) => [`${name(l)} installed.`, `${name(l)} quraşdırıldı.`]);
}

export function remove(have: Installed, id: string, socket: Socket): Result {
  if (id === 'cpu' && !socket.open && !('paste' in have)) return say(false, have, () => ['Open the socket lever first.', 'Əvvəlcə soketin qolunu açın.']);
  const next = { ...have };
  delete next[id];
  const blocker = Object.keys(next).find((other) => byId(other).needs.some((n) => met(n, have) && !met(n, next)));
  if (blocker) return say(false, have, (l) => [`Remove first: ${byId(blocker).name[l]}.`, `Əvvəlcə çıxarın: ${byId(blocker).name[l]}.`]);
  return say(true, next, (l) => [`${byId(id).name[l]} removed.`, `${byId(id).name[l]} çıxarıldı.`]);
}
