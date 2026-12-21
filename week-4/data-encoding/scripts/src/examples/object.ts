/**
 * This module showcases the capability of the encoder serializing complex JS Object,
 * and the ease of decoding deep nested field values.
 */

import {
  decode,
  elementCount,
  encode,
  fieldCount,
  headerLength,
  isEmpty,
  isNull,
  isUndefined,
  toBoolean,
  toNumber,
  toString,
  verifyMessageLength,
} from "../s11n";
import * as Assert from "node:assert";
import * as Option from "../option";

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

console.log({
  headerLength: headerLength(encoded),
  messageLength: encoded.length,
  verifyMessageLength: verifyMessageLength(encoded),
  isEmpty: isEmpty(encoded),
  fieldCount: fieldCount(encoded),
});

const seed = [];
for (let i = 0; i < elementCount(encoded, 4); i++) {
  seed.push(toNumber(decode(encoded, 4, i)));
}

const tags = [];
for (let i = 0; i < elementCount(encoded, 5); i++) {
  tags.push(toString(decode(encoded, 5, i)));
}

const issuers = [];
for (let i = 0; i < elementCount(encoded, 6); i++) {
  issuers.push({
    name: toString(decode(encoded, 6, i, 0)),
    address: toString(decode(encoded, 6, i, 1)),
  });
}

const decoded = {
  name: toString(decode(encoded, 0)),
  symbol: toString(decode(encoded, 1)),
  decimals: toNumber(decode(encoded, 2)),
  metadata: {
    id: toNumber(decode(encoded, 3, 0)),
    grade: toString(decode(encoded, 3, 1)),
    owner: {
      name: toString(decode(encoded, 3, 2, 0)),
      address: toString(decode(encoded, 3, 2, 1)),
    },
  },
  seed,
  tags,
  issuers,
  unique: toBoolean(decode(encoded, 7)),
  common: toBoolean(decode(encoded, 8)),
  null: isNull(decode(encoded, 9)) ? null : "Not NULL",
  undefined: isUndefined(decode(encoded, 10)) ? undefined : "Not UNDEFINED",
  none: Option.decode(decode(encoded, 11), toString),
  some: Option.decode(decode(encoded, 12), toString),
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
Assert.deepEqual(decoded, data);
