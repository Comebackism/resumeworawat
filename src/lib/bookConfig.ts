export const TOTAL_LEAVES = 6;
export const MIN_SPREAD = 0;
export const MAX_SPREAD = 6;
export const TOTAL_SPREADS = MAX_SPREAD - MIN_SPREAD + 1;

export interface SpreadMeta {
  spread: number;
  id: string;
  hash: string;
  label: string;
  code: string;
  pageRange: string;
  announcement: string;
  isContent: boolean;
}

export const BOOK_SPREADS: readonly SpreadMeta[] = [
  {
    spread: 0,
    id: "cover",
    hash: "#cover",
    label: "ปกหน้า",
    code: "COVER",
    pageRange: "FRONT",
    announcement: "ปกหน้า — สมุดบันทึกงานซ่อม วรวัฒน์ บุญเรือง",
    isContent: false,
  },
  {
    spread: 1,
    id: "profile",
    hash: "#profile",
    label: "โปรไฟล์",
    code: "01 / 05",
    pageRange: "01 — 02",
    announcement: "หน้า 1 จาก 5 — โปรไฟล์และระบบที่ใช้งานจริง",
    isContent: true,
  },
  {
    spread: 2,
    id: "experience",
    hash: "#experience",
    label: "ประสบการณ์",
    code: "02 / 05",
    pageRange: "03 — 04",
    announcement: "หน้า 2 จาก 5 — ประสบการณ์และการศึกษา",
    isContent: true,
  },
  {
    spread: 3,
    id: "skills",
    hash: "#skills",
    label: "ทักษะ",
    code: "03 / 05",
    pageRange: "05 — 06",
    announcement: "หน้า 3 จาก 5 — ทักษะและเครื่องมือ",
    isContent: true,
  },
  {
    spread: 4,
    id: "projects",
    hash: "#projects",
    label: "ผลงาน",
    code: "04 / 05",
    pageRange: "07 — 08",
    announcement: "หน้า 4 จาก 5 — ผลงานที่ใช้งานจริง",
    isContent: true,
  },
  {
    spread: 5,
    id: "contact",
    hash: "#contact",
    label: "ติดต่อ",
    code: "05 / 05",
    pageRange: "09 — 10",
    announcement: "หน้า 5 จาก 5 — ช่องทางติดต่อ",
    isContent: true,
  },
  {
    spread: 6,
    id: "back-cover",
    hash: "#back-cover",
    label: "ปกหลัง",
    code: "END",
    pageRange: "BACK",
    announcement: "ปกหลัง — จบสมุดบันทึกงานซ่อม",
    isContent: false,
  },
] as const;

export const INDEX_TABS = BOOK_SPREADS.filter((item) => item.isContent);

export const MOBILE_MENU_ITEMS = BOOK_SPREADS;

export function clampSpread(value: number): number {
  return Math.max(MIN_SPREAD, Math.min(MAX_SPREAD, Math.round(value)));
}

export function spreadFromHash(hash: string): number | null {
  const normalized = hash.replace(/^#/, "").trim().toLowerCase();
  if (!normalized) return null;
  const match = BOOK_SPREADS.find((item) => item.id === normalized);
  return match ? match.spread : null;
}

export function getBookShift(spread: number): string {
  if (spread <= MIN_SPREAD) return "-25%";
  if (spread >= MAX_SPREAD) return "25%";
  return "0%";
}

export function computeLeafZIndex(
  leafIndex: number,
  angle: number,
  isMoving: boolean,
  isDragged: boolean,
  totalLeaves = TOTAL_LEAVES,
): number {
  const base = angle <= -90 ? leafIndex + 1 : totalLeaves - leafIndex;
  if (isDragged) return 30 + base;
  if (isMoving) return 20 + base;
  return base;
}

export function computeMobilePageZIndex(
  pageIndex: number,
  angle: number,
  isMoving: boolean,
  isDragged: boolean,
  totalSpreads = TOTAL_SPREADS,
): number {
  const base = angle <= -55 ? pageIndex + 1 : totalSpreads - pageIndex;
  if (isDragged) return 30 + base;
  if (isMoving) return 20 + base;
  return base;
}
