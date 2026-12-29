export interface SharedDialCode {
  /** The country a number belongs to when no area code below claims it. */
  main: string;
  /** Country code -> the digits its national numbers start with. */
  areas: Record<string, readonly string[]>;
  /** Prefixes that belong to no country, such as toll-free. */
  shared?: readonly string[];
}

/**
 * Dial codes several countries use, and the area codes that tell them apart. Every other dial code
 * names its country by itself.
 */
export const SHARED_DIAL_CODES: Readonly<Record<string, SharedDialCode>> = {
  '1': {
    main: 'US',
    areas: {
      AG: ['268'],
      AI: ['264'],
      AS: ['684'],
      BB: ['246'],
      BM: ['441'],
      BS: ['242'],
      CA: (
        '204 226 236 249 250 257 263 289 306 343 354 365 367 368 382 403 416 418 428 431 437 438 450 468 474 506 514 519 548 579 581 584 587 604 613 639 647 672 683 705 709 742 ' +
        '753 778 780 782 807 819 825 867 873 879 902 905 942'
      ).split(' '),
      DM: ['767'],
      DO: ['809', '829', '849'],
      GD: ['473'],
      GU: ['671'],
      JM: ['658', '876'],
      KN: ['869'],
      KY: ['345'],
      LC: ['758'],
      MP: ['670'],
      MS: ['664'],
      PR: ['787', '939'],
      SX: ['721'],
      TC: ['649'],
      TT: ['868'],
      VC: ['784'],
      VG: ['284'],
      VI: ['340'],
    },
    shared: ['800', '833', '844', '855', '866', '877', '888', '900'],
  },
  '7': { main: 'RU', areas: { KZ: ['6', '7'] } },
  '39': { main: 'IT', areas: { VA: ['06698'] } },
  '44': {
    main: 'GB',
    areas: {
      GG: ['1481', '7781', '7839', '79111', '79117'],
      IM: ['1624', '74576', '7524', '7624', '7924'],
      JE: ['1534', '7509', '77003', '77007', '77008', '7797', '7829', '7937'],
    },
  },
  '47': { main: 'NO', areas: { SJ: ['79'] } },
  '61': { main: 'AU', areas: { CC: ['89162'], CX: ['89164'] } },
  '212': { main: 'MA', areas: { EH: ['5288', '5289'] } },
  '262': { main: 'RE', areas: { YT: ['269', '639'] } },
  '358': { main: 'FI', areas: { AX: ['18'] } },
  '590': { main: 'GP', areas: {} },
  '599': { main: 'CW', areas: { BQ: ['3', '4', '7'] } },
};
