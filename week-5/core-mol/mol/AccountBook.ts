import { Bytes, BytesLike, mol, Num, NumLike } from "@ckb-js-std/core";

export type AccountBookDataLike = {
  proof: BytesLike;
  totalIncomeUdt: NumLike;
  withdrawnUdt?: NumLike | null;
};

@mol.codec(
  mol.table({
    proof: mol.Bytes,
    totalIncomeUdt: mol.Uint128,
    withdrawnUdt: mol.Uint128Opt,
  })
)
export class AccountBookData extends mol.Entity.Base<
  AccountBookDataLike,
  AccountBookData
>() {
  constructor(
    public proof: Bytes,
    public totalIncomeUdt: Num,
    public withdrawnUdt: Num | null
  ) {
    super();
  }

  static from(op: AccountBookDataLike): AccountBookData {
    if (op instanceof AccountBookData) {
      return op;
    }
    return new AccountBookData(
      op.proof,
      BigInt(op.totalIncomeUdt),
      null, // optionToNum(op.withdrawnUdt),
    );
  }
}
