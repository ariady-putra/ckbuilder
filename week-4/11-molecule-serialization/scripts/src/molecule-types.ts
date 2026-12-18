import { ccc } from "@ckb-ccc/core";

export const encode = (utf8: string) =>
  ccc.bytesFrom(utf8, "utf8");

export function packByte32FromString(utf8: string) {
  const encoded = encode(utf8);
  return ccc.hexFrom([
    ...encoded,
    ...new Uint8Array(32 - encoded.length),
  ]);
}

export function packTokenInfo(token: {
  name: string,
  symbol: string,
  decimals: number,
  totalSupply: bigint,
}) {
  return ccc.bytesConcat(
    packByte32FromString(token.name),
    packByte32FromString(token.symbol),
    ccc.numLeToBytes(token.decimals, 1),
    ccc.numLeToBytes(token.totalSupply, 16),
  );
}

export function packFixVec(items: ccc.Bytes) {
  return ccc.bytesConcat(ccc.numLeToBytes(items.length, 4), items);
}

export function packDynVec(...fixVecs: ccc.Bytes[]) {
  const offsets = ccc.bytesConcat(
    ...fixVecs
      .reduce(
        (offsets, fixVec, i) => {
          if (i < fixVecs.length - 1)
            offsets.push(offsets[offsets.length - 1] + fixVec.length);
          return offsets;
        },
        [4 * (fixVecs.length + 1)],
      )
      .map(
        (offset) =>
          ccc.numLeToBytes(offset, 4)
      )
  );
  const items = ccc.bytesConcat(...fixVecs);

  return ccc.bytesConcat(
    ccc.numLeToBytes(4 + offsets.length + items.length, 4),
    offsets,
    items,
  );
}
