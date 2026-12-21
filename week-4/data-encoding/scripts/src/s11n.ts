import { ccc } from "@ckb-ccc/core";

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

export const headerLength =
  (encoded: ccc.Bytes) =>
    toNumber(encoded.subarray(0, 2));

export function verifyMessageLength(encoded: ccc.Bytes) {
  const h = headerLength(encoded);
  return encoded.length === toNumber(encoded.subarray(h - 2, h));
}

//#region Encoded data utils
export const isEmpty =
  (encoded: ccc.Bytes) =>
    encoded.length >= 2 &&
    encoded[0] === 2 &&
    encoded[1] === 0;

export const fieldCount =
  (encoded: ccc.Bytes, ...fieldIndex: number[]) =>
    headerLength(fieldIndex.length ? decode(encoded, ...fieldIndex) : encoded) / 2 - 1;

export const elementCount = fieldCount;
export const arrayLength = elementCount;
//#endregion

export function decode(encoded: ccc.Bytes, ...fieldIndex: number[]): ccc.Bytes {
  const [curr, ...next] = fieldIndex;

  const b = curr * 2;
  const e = (curr + 1) * 2;

  const begin = toNumber(encoded.subarray(b, b + 2));
  const end = toNumber(encoded.subarray(e, e + 2));

  const decoded = encoded.subarray(begin, end);

  return next.length ? decode(decoded, ...next) : decoded;
}

//#region Decoded data utils
export const toString =
  (decoded: ccc.Bytes) =>
    ccc.bytesTo(decoded, "utf8");

export const toBigint =
  (decoded: ccc.Bytes) =>
    ccc.numLeFromBytes(decoded);

export const toNumber =
  (decoded: ccc.Bytes) =>
    Number(toBigint(decoded));

export const toBoolean =
  (decoded: ccc.Bytes) =>
    toBigint(decoded) !== 0n;

export const isNull =
  (decoded: ccc.Bytes) =>
    decoded.length === 2 &&
    decoded[0] === 2 &&
    decoded[1] === 0;

export const isUndefined = isNull;
//#endregion
