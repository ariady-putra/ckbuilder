import { ccc } from "@ckb-ccc/core";
import * as assert from "node:assert";

export function encode(data: Object): ccc.Bytes {
  const values = Object.values(data);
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

      case "object":
        {
          const bytes: ccc.Bytes = encode(value);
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
};                                        //  46 bytes

console.log(JSON.stringify(data).length); // 146 bytes
const encoded = encode(data);    //  70 bytes (70-46 = 24 bytes overhead)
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
};

console.log({ encoded, decoded });
// {
//   encoded: Uint8Array(70) [
//      10,   0, 19,   0,  22,   0,  23,   0,  70,   0, 65, 66,
//      67,  32, 84, 111, 107, 101, 110,  65,  66,  67,  0,  8,
//       0,  10,  0,  11,   0,  47,   0, 210,   4,  65,  6,  0,
//      13,   0, 36,   0,  77, 101, 108, 105, 115, 115, 97, 99,
//     107, 116, 49,  95,  48, 120,  49,  50,  51,  52, 53, 54,
//      55,  56, 57,  48,  97,  98,  99, 100, 101, 102
//   ],
//   decoded: {
//     name: 'ABC Token',
//     symbol: 'ABC',
//     decimals: 0,
//     metadata: { id: 1234, grade: 'A', owner: [Object] }
//   }
// }
assert.deepEqual(decoded, data);
