import * as s11n from "./s11n";

export const none = [];
export const some = <T>(value: T) => [value];

export const isNone =
  (decoded: Uint8Array) =>
    decoded.length === 2 &&
    decoded[0] === 2 &&
    decoded[1] === 0;

export const isSome =
  (decoded: Uint8Array) =>
    !isNone(decoded);

export const decode =
  <T>(encoded: Uint8Array, convert: (decoded: Uint8Array) => T) =>
    isNone(encoded) ? none : some(
      convert(s11n.decode(encoded, 0))
    );
