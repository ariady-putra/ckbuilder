import { arrayLength, decode, encode, toBigint, toBoolean, toString } from "@melissa-s11n/odette";
import { ccc } from "@ckb-ccc/core";
import * as Option from "@melissa-s11n/odette/Option";

const a1 = ccc.mol.String.encode("Molecule");
console.log(a1); // Uint8Array(12) [8, 0, 0, 0, 77, 111, 108, 101, 99, 117, 108, 101]
console.log(ccc.mol.String.decode(a1)); // Molecule

const a2 = encode(["Molecule"]);
console.log(a2); // Uint8Array(11) [1, 3, 11, 77, 111, 108, 101, 99, 117, 108, 101]
console.log(toString(decode(a2, 0))); // Molecule

const b1 = ccc.mol.array(ccc.mol.Byte4, 2).encode([
  ccc.numLeToBytes(1234567890),
  ccc.numLeToBytes(1234567890),
]);
console.log(b1); // Uint8Array(8) [210, 2, 150, 73, 210, 2, 150, 73]
console.log(ccc.mol.array(ccc.mol.Byte4, 2).decode(b1).map(ccc.numLeFromBytes)); // [ 1234567890n, 1234567890n ]

const b2 = encode([1234567890, 1234567890]);
console.log(b2); // Uint8Array(12) [1, 4, 8, 12, 210, 2, 150, 73, 210, 2, 150, 73]
console.log(Array(arrayLength(b2)).fill(0).map((_, i) => toBigint(decode(b2, i)))); // [ 1234567890n, 1234567890n ]

const c1 = ccc.mol.struct({
  a: ccc.mol.Byte4,
  b: ccc.mol.Byte4,
});
const c1e = c1.encode({
  a: ccc.numLeToBytes(1234567890),
  b: ccc.numLeToBytes(1234567890),
});
console.log(c1e); // Uint8Array(8) [210, 2, 150, 73, 210, 2, 150, 73]
const c1d = c1.decode(c1e);
console.log({
  a: ccc.numLeFromBytes(c1d.a),
  b: ccc.numLeFromBytes(c1d.b),
}); // { a: 1234567890n, b: 1234567890n }

const c2e = encode({
  a: 1234567890,
  b: 1234567890,
});
console.log(c2e); // Uint8Array(12) [1, 4, 8, 12, 210, 2, 150, 73, 210, 2, 150, 73]
const c2d = {
  a: toBigint(decode(c2e, 0)),
  b: toBigint(decode(c2e, 1)),
};
console.log(c2d); // { a: 1234567890n, b: 1234567890n }

const d1 = ccc.mol.table({
  a: ccc.mol.Byte4,
  b: ccc.mol.Byte4,
});
const d1e = d1.encode({
  a: ccc.numLeToBytes(1234567890),
  b: ccc.numLeToBytes(1234567890),
});
console.log(d1e); // Uint8Array(20) [20, 0, 0, 0, 12, 0, 0, 0, 16, 0, 0, 0, 210, 2, 150, 73, 210, 2, 150, 73]
const d1d = d1.decode(d1e);
console.log({
  a: ccc.numLeFromBytes(d1d.a),
  b: ccc.numLeFromBytes(d1d.b),
}); // { a: 1234567890n, b: 1234567890n }

const d2e = encode({
  a: 1234567890,
  b: 1234567890,
});
console.log(d2e); // Uint8Array(12) [1, 4, 8, 12, 210, 2, 150, 73, 210, 2, 150, 73]
const d2d = {
  a: toBigint(decode(d2e, 0)),
  b: toBigint(decode(d2e, 1)),
};
console.log(d2d); // { a: 1234567890n, b: 1234567890n }

const e1 = ccc.mol.vector(ccc.mol.Byte4);
const e1e = e1.encode([
  ccc.numLeToBytes(1234567890),
  ccc.numLeToBytes(1234567890),
]);
console.log(e1e); // Uint8Array(12) [2, 0, 0, 0, 210, 2, 150, 73, 210, 2, 150,  73]
console.log(e1.decode(e1e).map(ccc.numLeFromBytes)); // [ 1234567890n, 1234567890n ]

const e2e = encode([1234567890, 1234567890]);
console.log(e2e); // Uint8Array(12) [1, 4, 8, 12, 210, 2, 150, 73, 210, 2, 150, 73]
console.log(Array(arrayLength(e2e)).fill(0).map((_, i) => toBigint(decode(e2e, i)))); // [ 1234567890n, 1234567890n ]

const f1e = ccc.mol.option(ccc.mol.String).encode("<body />");
console.log(f1e); // Uint8Array(12) [8, 0, 0, 0, 60, 98, 111, 100, 121, 32, 47, 62]
const f1d = ccc.mol.option(ccc.mol.String).decode(f1e);
console.log(f1d); // <body />

const f2e = encode(Option.some("<body />"));
console.log(f2e); // Uint8Array(11) [1, 3, 11, 60, 98, 111, 100, 121, 32, 47, 62]
const [f2d] = Option.decode(f2e, toString);
console.log(f2d); // <body />

const g1 = ccc.mol.union({
  a: ccc.mol.String,
  b: ccc.mol.Uint64,
});
const g1e = g1.encode({ type: "a", value: "Molecule" });
console.log(g1e); // Uint8Array(16) [0, 0, 0, 0, 8, 0, 0, 0, 77, 111, 108, 101, 99, 117, 108, 101]
const g1d = g1.decode(g1e);
console.log({ [g1d.type]: g1d.value }); // { a: 'Molecule' }

const g2e = encode({ type: "a", value: "Molecule" });
console.log(g2e); // Uint8Array(13) [1, 4, 5, 13, 97, 77, 111, 108, 101, 99, 117, 108, 101]
console.log({ [toString(decode(g2e, 0))]: toString(decode(g2e, 1)) }); // { a: 'Molecule' }

const h1e = ccc.mol.Bool.encode(true);
console.log(h1e); // Uint8Array(1) [ 1 ]
console.log(ccc.mol.Bool.decode(h1e)); // true

const h2e = encode([true]);
console.log(h2e); // Uint8Array(4) [ 1, 3, 4, 1 ]
const [h2d] = Option.decode(h2e, toBoolean);
console.log(h2d); // true
