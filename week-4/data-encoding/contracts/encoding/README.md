# encoding

- Encoder: [`encode`](./tests/src/lib.rs#L114)
- Decoder: [`decode`](./contracts/encoding/src/lib.rs#L25)

## Supported Types

- String: Byte representation (e.g., `"text".as_bytes()`)
- Number: Byte representation (e.g., `1234u16.to_le_bytes()`)
- Boolean: Byte representation of `0u8` for `False`, `1u8` for `True`
- Option:
  - `None`: An empty encoded sequence `encode(&[])`
  - `Some(x)`: An encoded sequence containing the value `encode(&[x_bytes])`
- Array / Nested Object: Recursive call to `encode(&[...])`

The encoder is type-agnostic and operates solely on opaque byte slices. Data type conversion is the responsibility of the consumer, not the decoder. The serialized data remains very compact by decoupling data types from the encoding.

## Example Data

```json
{
  "a": "Melissa",
  "b": 1234567890,
  "c": {
    "d": [],
    "e": {},
    "f": ["A", "B", "C"],
    "g": {
      "h": 1,
      "i": "z"
    },
    "j": [
      {
        "k": 333,
        "l": ""
      },
      {
        "m": 4444,
        "n": "N/A"
      }
    ]
  }
}
```

## Encoded Data

```rs
vec![
    8, 0, 15, 0, 19, 0, 79, 0, 77, 101, 108, 105, 115, 115, 97, 210, 2, 150, 73, 12, 0, 14, 0, 16,
    0, 27, 0, 35, 0, 60, 0, 2, 0, 2, 0, 8, 0, 9, 0, 10, 0, 11, 0, 65, 66, 67, 6, 0, 7, 0, 8, 0, 1,
    122, 6, 0, 14, 0, 25, 0, 6, 0, 8, 0, 8, 0, 77, 1, 6, 0, 8, 0, 11, 0, 92, 17, 78, 47, 65,
]; // 79 bytes
```

## Decoding Cost

```log
[contract debug] decoded_field_0: [77, 101, 108, 105, 115, 115, 97]: Ok("Melissa")
[contract debug] estimated_cycles_cost: 76
[contract debug]
[contract debug] decoded_field_1: [210, 2, 150, 73]: 1234567890
[contract debug] estimated_cycles_cost: 76
[contract debug]
[contract debug] decoded_field_2400: [77, 1]: 333
[contract debug] estimated_cycles_cost: 289
[contract debug]
[contract debug] decoded_field_2411: [78, 47, 65]: Ok("N/A")
[contract debug] estimated_cycles_cost: 289
```

- Test: [`test_encoding`](./tests/src/tests.rs#L10)
- Util: [`estimate_cycle_costs`](./contracts/encoding/src/lib.rs#L13)
