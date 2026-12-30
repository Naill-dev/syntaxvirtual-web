export type Lang = 'en' | 'az';
export type Text = Record<Lang, string>;
/** One inspectable area. Units: 1 = 10 mm. Board is ATX: x ±12.2, z ±15.25 (negative z is the top edge). */
export interface Zone { id: string; name: Text; info: Text; at: [x: number, z: number]; size: [w: number, h: number, d: number]; }
const z = (id: string, en: string, az: string, infoEn: string, infoAz: string, at: Zone['at'], size: Zone['size']): Zone =>
  ({ id, name: { en, az }, info: { en: infoEn, az: infoAz }, at, size });

export const zones: Zone[] = [
  z('socket', 'CPU socket (AM5)', 'CPU soketi (AM5)', 'Holds the processor. A lever locks it. Only an AM5 CPU fits, and the triangle marks must match.', 'Prosessoru saxlayır. Qol onu kilidləyir. Yalnız AM5 prosessor oturur, üçbucaq işarələri üst-üstə düşməlidir.', [-1.2, -7.5], [6.2, 1.2, 6.2]),
  z('cooler', 'Cooler mounting holes', 'Soyuducu bərkitmə yerləri', 'Four points around the socket. Uneven pressure here causes overheating.', 'Soketin ətrafındakı dörd nöqtə. Qeyri-bərabər sıxılma qızmaya səbəb olur.', [-4.9, -11.2], [1.4, 0.8, 1.4]),
  z('ram', 'DDR5 DIMM slots', 'DDR5 RAM yuvaları', 'Four slots. With two sticks use A2 and B2 (second and fourth from the CPU) for dual channel.', 'Dörd yuva. İki plankada dual channel üçün A2 və B2 (CPU-dan 2-ci və 4-cü) istifadə olunur.', [7.3, -7.2], [4.4, 1.6, 14]),
  z('pcie', 'PCIe x16 slot', 'PCIe x16 yuvası', 'For the graphics card. Use the slot closest to the CPU.', 'Videokart üçündür. CPU-ya ən yaxın yuvadan istifadə edin.', [-3.6, 2], [9.4, 1.4, 1.3]),
  z('pciex1', 'PCIe expansion slots', 'PCIe genişlənmə yuvaları', 'For network, sound or other add-in cards.', 'Şəbəkə, səs və digər əlavə kartlar üçündür.', [-4.5, 9.2], [7.6, 1.4, 3.6]),
  z('m2', 'M.2 NVMe slot', 'M.2 NVMe yuvası', 'For a gumstick-shaped SSD. Insert at an angle, then fix with one screw.', 'Nazik SSD üçündür. Maili taxılır, sonra bir vintlə bərkidilir.', [-2.5, -1.4], [9.2, 0.8, 2.4]),
  z('sata', 'SATA ports', 'SATA portları', 'Data cables for SATA SSDs and hard drives. Power comes separately from the PSU.', 'SATA SSD və HDD üçün data kabelləri. Qida ayrıca PSU-dan gəlir.', [11.2, 7.8], [1.8, 1.4, 5]),
  z('atx24', '24-pin ATX power', '24 pinli ATX qida', 'Main board power. If it is loose, the PC usually does nothing at all.', 'Platanın əsas qidası. Boş qalsa, kompüter adətən heç reaksiya vermir.', [11.2, -6], [1.6, 1.6, 5.4]),
  z('eps8', '8-pin CPU power', '8 pinli CPU qidası', 'Feeds the processor. Forgetting it is a common cause of a black screen.', 'Prosessoru qidalandırır. Unudulması qara ekranın tez-tez rast gəlinən səbəbidir.', [-6.4, -14.2], [2.6, 1.5, 1.4]),
  z('io', 'Rear I/O ports', 'Arxa I/O portları', 'USB, network, audio and video outputs that face out of the case.', 'Korpusdan bayıra baxan USB, şəbəkə, səs və video çıxışları.', [-10.8, -9], [2.8, 4.2, 9]),
  z('vrm', 'VRM heatsinks', 'VRM radiatorları', 'Cool the circuits that convert 12 V into the low voltage the CPU needs.', '12 V-u CPU üçün aşağı gərginliyə çevirən sxemləri soyudur.', [-6.8, -8], [2.2, 2.6, 8.6]),
  z('chipset', 'Chipset', 'Çipset', 'Connects storage, USB and expansion slots to the CPU.', 'Yaddaş qurğularını, USB və yuvaları CPU ilə əlaqələndirir.', [5.2, 7.4], [5, 1.4, 5]),
  z('cmos', 'CMOS battery (CR2032)', 'CMOS batareyası (CR2032)', 'Keeps the clock and settings. A wrong date after power-off suggests it is empty.', 'Saatı və ayarları saxlayır. Söndürüləndən sonra tarix səhvdirsə, batareya boşalıb.', [2.4, 3.6], [2.4, 0.9, 2.4]),
  z('usb', 'USB headers', 'USB konnektorları', 'Connect the case’s front USB ports.', 'Korpusun ön USB portları buraya qoşulur.', [11.2, 1.2], [1.4, 1.2, 4]),
  z('front', 'Front panel header', 'Ön panel konnektoru', 'Power button, reset and lights. Check the pin diagram in the manual.', 'Power düyməsi, reset və işıqlar. Pin sxemini təlimatdan yoxlayın.', [8, 14], [3.4, 1, 1.2]),
];
