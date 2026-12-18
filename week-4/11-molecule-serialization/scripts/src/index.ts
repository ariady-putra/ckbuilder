import { encode, packByte32FromString, packDynVec, packFixVec, packTokenInfo } from "./molecule-types";
import * as assert from "node:assert";

const nameBytes = packByte32FromString("CKB");
console.log({ nameBytes });
// "CKB" as UTF-8 = [0x43, 0x4b, 0x42], then 29 zero bytes
// Result: 0x434b420000000000000000000000000000000000000000000000000000000000
assert.equal(nameBytes, "0x434b420000000000000000000000000000000000000000000000000000000000");

const packed = packTokenInfo({
  name: "Nervos CKByte",
  symbol: "CKB",
  decimals: 8,
  totalSupply: 33_600_000_000_00000000n,
});
console.log({ packed });
// packed.length === 81 — always, for any TokenInfo
assert.equal(packed.length, 81);

// DynVec of two strings "hi" and "hello"
// [12 bytes header: total=27, off0=12, off1=18] [hi as FixVec] [hello as FixVec]
const dynVec = packDynVec(
  packFixVec(encode("hi")),    // fixVec("hi")   .length = 6 [2,0,0,0, h,i]
  packFixVec(encode("hello")), // fixVec("hello").length = 9 [5,0,0,0, h,e,l,l,o]
);
console.log({ dynVec });
// [total:     , offset("hi"):  , offset("hello"):  , fixVec("hi"):           , fixVec("hello"):                          ]
// [ numLeBytes,      numLeBytes,         numLeBytes,     numLeBytes, 'h', 'i',        numLeBytes, 'h', 'e', 'l', 'l', 'o']
// [27, 0, 0, 0,     12, 0, 0, 0,        18, 0, 0, 0,     2, 0, 0, 0, 104, 105,        5, 0, 0, 0, 104, 101, 108, 108, 111] // dynVec: Uint8Array(27)
// [total=27   , offset("hi")=12, offset("hello")=18, fixVec("hi")=2, 'h', 'i', fixVec("hello")=5, 'h', 'e', 'l', 'l', 'o']
