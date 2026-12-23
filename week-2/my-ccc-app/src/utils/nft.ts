import { ccc } from "@ckb-ccc/connector-react";
import { completeAndSend } from "./transaction";
import { createSpore, findCluster, findSpore, meltSpore, transferSpore } from "@ckb-ccc/spore";
import { createSporeCluster } from "@ckb-ccc/spore";

export type NFT = {
  name: string;
  description: string;
  image: string;
  immortal: boolean;
};

// const luaScript = `
// -- This Lua script defines an interactive DOB
// -- The DOB's displayed properties change based on block number
// 
// local block_num = ckb.load_block_number()
// local age = math.floor(block_num / 1000)
// 
// return {
//   name = (age % 2 == 0) "♂ Crystal" or "♀ Crystal",
//   age = age,
//   size = math.min(age * 10, 100),
//   color = (age % 2 == 0) and "#3a86ff" or "#ff6b6b",
//   description = "A crystal that pulses with each 1000 blocks on CKB"
// }
// `;

export async function mint({ signer, nft }: {
  signer: ccc.Signer;
  nft: NFT;
}) {
  const image = await fetch(nft.image);

  const { tx: clusterTx, id: clusterId } = await createSporeCluster({
    signer,
    data: {
      name: nft.name,
      description: nft.description,
    },
  });
  console.log("Cluster ID:", clusterId);
  await completeAndSend({ signer, tx: clusterTx });

  const { tx, id: sporeId } = await createSpore({
    signer,
    data: {
      //#region Plain UTF-8 text
      // contentType: "text/plain",
      // content: new TextEncoder().encode(nft.name),
      //#endregion

      //#region Lua script
      // contentType: "application/lua",
      // content: new TextEncoder().encode(luaScript),
      //#endregion

      contentType: `image/jpg;immortal=${nft.immortal}`,
      content: await image.arrayBuffer(),

      clusterId,
    },
    clusterMode: "lockProxy",
  });
  console.log("Spore ID:", sporeId);

  return completeAndSend({ signer, tx });
}

export async function view({ client, clusterId, sporeId }: {
  client: ccc.Client;
  clusterId: string;
  sporeId: string;
}) {
  const [cluster, spore] = await Promise.all([
    findCluster(client, clusterId),
    findSpore(client, sporeId),
  ]);

  const image = ccc.bytesFrom(`${spore?.sporeData.content}`);
  const imageBlob = new Blob([new Uint8Array(image)], { type: "image/jpg" });

  return {
    name: cluster?.clusterData.name,
    description: cluster?.clusterData.description,
    image: URL.createObjectURL(imageBlob),
    immortal: spore?.sporeData.contentType.endsWith("immortal=true"),
  };
}

export async function transfer({ signer, sporeId, toAddress }: {
  signer: ccc.Signer;
  sporeId: string;
  toAddress: string;
}) {
  // Resolve the recipient's lock script from their address
  const { script: toLock } = await ccc.Address.fromString(toAddress, signer.client);

  const { tx } = await transferSpore({
    signer,
    id: sporeId,
    to: toLock,
  });

  return completeAndSend({ signer, tx });
}

export async function burn({ signer, sporeId }: {
  signer: ccc.Signer;
  sporeId: string;
}) {
  const { tx } = await meltSpore({ signer, id: sporeId });
  return completeAndSend({ signer, tx });
}
