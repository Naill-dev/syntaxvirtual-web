import { required, type Installed, type Socket } from './hardware';
import type { Text } from './zones';

/** POST and fault logic, computed only from what is really in the machine. */
export type State = 'nopower' | 'nodisplay' | 'restart' | 'overheat' | 'ok';
export interface Post { state: State; reason: Text; temp: number; ramGb: number; drives: string[]; }
const r = (en: string, az: string): Text => ({ en, az });

export function post(have: Installed, socket: Socket, loose: string[]): Post {
  const on = (id: string) => id in have && !loose.includes(id);
  const ramGb = ['ram1', 'ram2'].filter(on).length * 16;
  const drives = [on('m2') && 'NVMe SSD 1 TB', on('ssd') && on('satadata_ssd') && on('satapwr_ssd') && 'SATA SSD 500 GB', on('hdd') && on('satadata_hdd') && on('satapwr_hdd') && 'HDD 2 TB'].filter(Boolean) as string[];
  const temp = on('paste') && on('cooler') ? 38 : 97;
  const out = (state: State, reason: Text): Post => ({ state, reason, temp, ramGb, drives });
  if (!on('board') || !on('psu') || !on('atx24')) return out('nopower', r('No lights and no fans.', 'Heç bir işıq yanmır, ventilyatorlar fırlanmır.'));
  if (!on('cpu') || socket.open || !on('eps8')) return out('nodisplay', r('Fans spin, CPU debug LED is lit, no picture.', 'Ventilyatorlar fırlanır, CPU LED-i yanır, görüntü yoxdur.'));
  if (!ramGb) return out('nodisplay', r('Beeps and DRAM LED, no picture.', 'Bip səsi və DRAM LED-i, görüntü yoxdur.'));
  if (!on('gpu') || !('gpupwr' in have)) return out('nodisplay', r('VGA LED is lit, monitor says “No signal”.', 'VGA LED-i yanır, monitorda “No signal”.'));
  if (loose.includes('gpupwr') || loose.includes('ram1') || loose.includes('ram2')) return out('restart', r('It starts, then restarts again and again.', 'Açılır, sonra təkrar-təkrar restart edir.'));
  if (!on('cooler')) return out('overheat', r('CPU reaches 100 °C and the PC shuts down.', 'CPU 100 °C-yə çatır və kompüter sönür.'));
  return out('ok', temp > 90 ? r('Boots, but the CPU temperature is dangerously high.', 'Açılır, amma CPU temperaturu təhlükəli dərəcədə yüksəkdir.') : r('POST passed.', 'POST uğurla keçdi.'));
}

interface Scenario { name: Text; hint: Text; causes: { missing?: string[]; loose?: string[]; why: Text }[]; }
export const scenarios: Scenario[] = [
  { name: r('A: No power', 'A: Açılmır'), hint: r('Check the cables from the power supply to the board.', 'PSU-dan plataya gedən kabelləri yoxlayın.'), causes: [{ missing: ['atx24'], why: r('The 24-pin cable was unplugged.', '24 pinli kabel çıxmışdı.') }] },
  { name: r('B: No picture', 'B: Görüntü yoxdur'), hint: r('Look closely for a part sitting higher than it should. Reseat it.', 'Yerindən hündürdə duran hissəni axtarın və yenidən taxın.'), causes: [{ loose: ['ram1', 'ram2'], why: r('Both RAM sticks were not seated.', 'Hər iki RAM tam oturmamışdı.') }, { loose: ['gpu'], why: r('The graphics card was not seated.', 'Videokart tam oturmamışdı.') }] },
  { name: r('C: SSD not detected', 'C: SSD görünmür'), hint: r('A SATA drive needs two cables.', 'SATA diskə iki kabel lazımdır.'), causes: [{ missing: ['satadata_ssd'], why: r('The SSD data cable was missing.', 'SSD data kabeli yox idi.') }, { missing: ['satapwr_ssd'], why: r('The SSD power cable was missing.', 'SSD qida kabeli yox idi.') }] },
  { name: r('D: CPU too hot', 'D: CPU qızır'), hint: r('Take the cooler off and check what is under it.', 'Soyuducunu çıxarıb altını yoxlayın.'), causes: [{ missing: ['paste'], why: r('There was no thermal paste.', 'Termopasta yox idi.') }, { loose: ['cooler'], why: r('The cooler was not tightened.', 'Soyuducu bərkidilməmişdi.') }] },
  { name: r('E: Keeps restarting', 'E: Restart edir'), hint: r('Unstable power or memory: check the graphics plug and RAM.', 'Qida və ya yaddaş qeyri-sabitdir: videokart fişini və RAM-ı yoxlayın.'), causes: [{ loose: ['gpupwr'], why: r('The PCIe power plug was half inserted.', 'PCIe qida fişi yarımçıq taxılmışdı.') }, { loose: ['ram2'], why: r('One RAM stick was loose.', 'Bir RAM plankası boş idi.') }] },
];

export interface Case { id: number; cause: number; hints: number; tests: number; reseats: number; mistakes: number; }
export function startCase(id: number) {
  const cause = Math.floor(Math.random() * scenarios[id].causes.length);
  const { missing = [], loose = [] } = scenarios[id].causes[cause];
  const have: Installed = Object.fromEntries(required().map((p) => [p.id, p.id === 'ram1' ? 'A2' : p.id === 'ram2' ? 'B2' : p.spots[0]]));
  missing.forEach((part) => delete have[part]);
  return { have, loose, ticket: { id, cause, hints: 0, tests: 0, reseats: 0, mistakes: 0 } as Case };
}
export const solved = (have: Installed, loose: string[]) => !loose.length && required().every((p) => p.id in have);
