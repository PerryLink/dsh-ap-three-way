export interface FixedMoneyV2 {
  minorUnits: bigint;
  scale: number;
  serialized: string;
}

export function parseFixedMoneyV2(raw: string | number, scale = 2): FixedMoneyV2 {
  let s = String(raw ?? '').trim();
  let neg = false;
  if (s.startsWith('(') && s.endsWith(')')) {
    neg = true;
    s = s.slice(1, -1).trim();
  }
  s = s.replace(/[¥$€£,\s]/g, '');
  if (s.startsWith('-')) {
    neg = !neg;
    s = s.slice(1);
  }
  const [iPart, fRaw = ''] = s.split('.');
  const frac = (fRaw + '0'.repeat(scale)).slice(0, scale);
  let minor = BigInt((iPart || '0') + frac);
  if (neg && minor !== 0n) minor = -minor;
  const abs = minor < 0n ? -minor : minor;
  const str = abs.toString().padStart(scale + 1, '0');
  const serialized = `${minor < 0n ? '-' : ''}${str.slice(0, -scale)}.${str.slice(-scale)}`;
  return { minorUnits: minor, scale, serialized };
}

export function verifyThreeWayMatchFen(input: {
  poAmountFen: bigint;
  receiptAmountFen: bigint;
  invoiceAmountFen: bigint;
  toleranceFen?: bigint;
}): { schema: 'DomainResult/v1'; matched: boolean; varianceFen: bigint } {
  const tol = input.toleranceFen ?? 0n;
  const diff1 = input.poAmountFen - input.invoiceAmountFen;
  const diff2 = input.receiptAmountFen - input.invoiceAmountFen;
  const abs1 = diff1 < 0n ? -diff1 : diff1;
  const abs2 = diff2 < 0n ? -diff2 : diff2;
  const maxVar = abs1 > abs2 ? abs1 : abs2;
  return { schema: 'DomainResult/v1', matched: maxVar <= tol, varianceFen: maxVar };
}
