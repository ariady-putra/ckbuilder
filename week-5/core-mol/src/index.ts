import { AccountBookData } from "../mol/AccountBook";

const data = AccountBookData.from({
  proof: ArrayBuffer.prototype,
  totalIncomeUdt: 0,
});

const encoded = AccountBookData.encode(data);

console.log({ data, encoded });
