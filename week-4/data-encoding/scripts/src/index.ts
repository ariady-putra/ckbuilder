import { exec } from "node:child_process";
import { promisify } from "node:util";
import { stdin, stdout } from "node:process";
import * as readline from 'node:readline/promises';

const menu: Record<string, any> = {
  "1": ["JS Object", "npx tsx ./src/examples/object.ts"],
  "2": ["Simple Map", "npx tsx ./src/examples/map.ts"],
  "3": ["Complex Map", "npx tsx ./src/examples/complex-map.ts"],
  "q": ["to quit"],
};
const menuKeys = Object.keys(menu);
const showKeys = `[${menuKeys.join("/")}]`;

const iface = readline.createInterface({
  input: stdin,
  output: stdout,
});

const asyncExec = promisify(exec);

(async () => {
  while (true) {
    console.log("Select which example to run:");
    menuKeys.forEach(
      (key) =>
        console.log(`[${key}] ${menu[key][0]}`)
    );

    const choice = await iface.question(`Choice ${showKeys}: `);
    if (choice.toLowerCase() === "q") break;

    if (!menuKeys.includes(choice)) {
      console.log();
      console.log(`Valid inputs are ${showKeys}`);
      console.log();
      continue;
    }

    const [_, cmd] = menu[choice];

    console.log();
    console.log(`Executing ${cmd}`);
    console.log();

    const { stdout, stderr } = await asyncExec(`FORCE_COLOR=1 ${cmd}`);
    if (!stderr) console.log(stdout);

    await iface.question("Press [enter] to continue");
    console.log();
  }
})().finally(() => iface.close());
