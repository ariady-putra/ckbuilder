import { ccc } from "@ckb-ccc/core";
import * as assert from "node:assert";
import * as Option from "./option";

export function encode(data: Object): ccc.Bytes {
  const values = Object.values(data ?? []);
  const fieldCount = values.length;
  const headerLength = (fieldCount + 1) * 2;

  const fieldValues = [];
  const offsets = [headerLength];

  for (const value of values) {
    const typeOfValue = typeof value;
    switch (typeOfValue) {
      case "string":
        {
          const bytes = ccc.bytesFrom(value, "utf8");
          const offset = bytes.length;

          fieldValues.push(bytes);
          offsets.push(offsets[offsets.length - 1] + offset);
          break;
        }

      case "number":
      case "bigint":
        {
          const bytes = ccc.numLeToBytes(value);
          const offset = bytes.length;

          fieldValues.push(bytes);
          offsets.push(offsets[offsets.length - 1] + offset);
          break;
        }

      case "boolean":
        {
          const bytes = ccc.numLeToBytes(value ? 1 : 0);
          const offset = bytes.length;

          fieldValues.push(bytes);
          offsets.push(offsets[offsets.length - 1] + offset);
          break;
        }

      case "object":
        {
          const bytes = encode(value);
          const offset = bytes.length;

          fieldValues.push(bytes);
          offsets.push(offsets[offsets.length - 1] + offset);
          break;
        }

      case "undefined":
        {
          const bytes = encode([]);
          const offset = bytes.length;

          fieldValues.push(bytes);
          offsets.push(offsets[offsets.length - 1] + offset);
          break;
        }

      default:
        {
          throw new Error(
            "Unsupported type of value",
            {
              cause: { value, type: typeOfValue },
            },
          );
        }
    }
  }

  return ccc.bytesConcat(
    ...offsets.map(
      (offset) =>
        ccc.numLeToBytes(offset, 2)
    ),
    ...fieldValues,
  );
}

export function decode(encoded: ccc.Bytes, ...fieldIndex: number[]): ccc.Bytes {
  const [curr, ...next] = fieldIndex;

  const b = curr * 2;
  const e = (curr + 1) * 2;

  const begin = ccc.numLeFromBytes(encoded.subarray(b, b + 2));
  const end = ccc.numLeFromBytes(encoded.subarray(e, e + 2));

  const decoded = encoded.subarray(Number(begin), Number(end));

  return next.length ? decode(decoded, ...next) : decoded;
}

const data = {
  name: "ABC Token",                      //   9 bytes
  symbol: "ABC",                          //   3 bytes
  decimals: 0,                            //   1 byte
  metadata: {
    id: 1234,                             //   2 bytes
    grade: "A",                           //   1 byte
    owner: {
      name: "Melissa",                    //   7 bytes
      address: "ckt1_0x1234567890abcdef", //  23 bytes
    },
  },
  seed: [1, 23, 456, 7890],               //   6 bytes
  tags: ["token", "nft"],                 //   8 bytes
  issuers: [
    {
      name: "Satoshi",                    //   7 bytes
      address: "btc1_0x1234567890abcdef", //  23 bytes
    },
    {
      name: "Vitalik",                    //   7 bytes
      address: "eth1_0x1234567890abcdef", //  23 bytes
    },
  ],
  unique: true,                           //   1 byte
  common: false,                          //   1 byte
  null: null,                             //   0 bytes
  undefined: undefined,                   //   0 bytes
  none: Option.none,                      //   0 bytes
  some: Option.some("<body />"),   //   8 bytes
};                                        // 130 bytes

console.log(JSON.stringify(data).length); // 385 bytes
const encoded = encode(data);    // 216 bytes (216-130 = 86 bytes overhead)

const seedCount = ccc.numLeFromBytes(decode(encoded, 4).subarray(0, 2)) / 2n - 1n;
const seed = [];
for (let i = 0; i < seedCount; i++) {
  seed.push(Number(ccc.numLeFromBytes(decode(encoded, 4, i))));
}

const tagsCount = ccc.numLeFromBytes(decode(encoded, 5).subarray(0, 2)) / 2n - 1n;
const tags = [];
for (let i = 0; i < tagsCount; i++) {
  tags.push(ccc.bytesTo(decode(encoded, 5, i), "utf8"));
}

const issuersCount = ccc.numLeFromBytes(decode(encoded, 6).subarray(0, 2)) / 2n - 1n;
const issuers = [];
for (let i = 0; i < issuersCount; i++) {
  issuers.push({
    name: ccc.bytesTo(decode(encoded, 6, i, 0), "utf8"),
    address: ccc.bytesTo(decode(encoded, 6, i, 1), "utf8"),
  });
}

const isNone =
  (decoded: ccc.Bytes) =>
    decoded.length === 2 &&
    decoded[0] === 2 &&
    decoded[1] === 0;

const isNull =
  (decoded: ccc.Bytes) =>
    decoded.length === 2 &&
    decoded[0] === 2 &&
    decoded[1] === 0;

const isUndefined =
  (decoded: ccc.Bytes) =>
    decoded.length === 2 &&
    decoded[0] === 2 &&
    decoded[1] === 0;

const decoded = {
  name: ccc.bytesTo(decode(encoded, 0), "utf8"),
  symbol: ccc.bytesTo(decode(encoded, 1), "utf8"),
  decimals: Number(ccc.numLeFromBytes(decode(encoded, 2))),
  metadata: {
    id: Number(ccc.numLeFromBytes(decode(encoded, 3, 0))),
    grade: ccc.bytesTo(decode(encoded, 3, 1), "utf8"),
    owner: {
      name: ccc.bytesTo(decode(encoded, 3, 2, 0), "utf8"),
      address: ccc.bytesTo(decode(encoded, 3, 2, 1), "utf8"),
    },
  },
  seed,
  tags,
  issuers,
  unique: ccc.numLeFromBytes(decode(encoded, 7)) !== 0n,
  common: ccc.numLeFromBytes(decode(encoded, 8)) !== 0n,
  null: isNull(decode(encoded, 9)) ? null : "Not NULL",
  undefined: isUndefined(decode(encoded, 10)) ? undefined : "Not UNDEFINED",
  none: isNone(decode(encoded, 11)) ? Option.none : Option.some(ccc.bytesTo(decode(encoded, 11, 0), "utf8")),
  some: isNone(decode(encoded, 12)) ? Option.none : Option.some(ccc.bytesTo(decode(encoded, 12, 0), "utf8")),
};

console.log({ encoded, decoded });
// {
//   encoded: Uint8Array(216) [
//      28,   0,  37,   0,  40,  0,  41,   0,  88,   0, 104,   0,
//     118,   0, 196,   0, 197,  0, 198,   0, 200,   0, 202,   0,
//     204,   0, 216,   0,  65, 66,  67,  32,  84, 111, 107, 101,
//     110,  65,  66,  67,   0,  8,   0,  10,   0,  11,   0,  47,
//       0, 210,   4,  65,   6,  0,  13,   0,  36,   0,  77, 101,
//     108, 105, 115, 115,  97, 99, 107, 116,  49,  95,  48, 120,
//      49,  50,  51,  52,  53, 54,  55,  56,  57,  48,  97,  98,
//      99, 100, 101, 102,  10,  0,  11,   0,  12,   0,  14,   0,
//      16,   0,   1,  23,
//     ... 116 more items
//   ],
//   decoded: {
//     name: 'ABC Token',
//     symbol: 'ABC',
//     decimals: 0,
//     metadata: { id: 1234, grade: 'A', owner: [Object] },
//     seed: [ 1, 23, 456, 7890 ],
//     tags: [ 'token', 'nft' ],
//     issuers: [ [Object], [Object] ],
//     unique: true,
//     common: false,
//     null: null,
//     undefined: undefined,
//     none: [],
//     some: [ '<body />' ]
//   }
// }
assert.deepEqual(decoded, data);
