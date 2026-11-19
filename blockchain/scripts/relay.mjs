import "./env.mjs";
import {
  MeshWallet, BlockfrostProvider, MeshTxBuilder,
  serializePlutusScript, deserializeAddress, mConStr0,
} from "@meshsdk/core";
import { applyParamsToScript } from "@meshsdk/core-csl";
import { readFileSync } from "fs";

// Usage: node --experimental-wasm-modules relay.mjs <escrow_tx> [winner_file]
// (falls back to the LOCK_TX environment variable and ./winner.json)
const LOCK_TX = process.argv[2] ?? process.env.LOCK_TX;
const WINNER_FILE = process.argv[3] ?? "winner.json";

if (!process.env.BLOCKFROST_KEY) {
  throw new Error("No Blockfrost key found. Set BLOCKFROST_KEY, or BLOCKFROST_PROJECT_ID in backend/.env.");
}
if (!/^[0-9a-f]{64}$/i.test(LOCK_TX ?? "")) {
  throw new Error("The escrow transaction hash must be 64 hex characters.");
}

// 1. Read Midnight's result
const w = JSON.parse(readFileSync(WINNER_FILE, "utf8"));
if (!w.hasWinner) throw new Error("Midnight reports no winner.");
if (!/^[0-9a-f]{56}$/i.test(w.winnerPayout)) throw new Error("Bad winner key in the winner file.");
if (!w.revealClosed && process.env.FORCE !== "1") {
  throw new Error("The reveal window was still open when the winner file was written.");
}
console.log(`Midnight winner: bid ${w.lowestBid}, payout key ${w.winnerPayout}`);

// 2. Set it on the Cardano escrow
const provider = new BlockfrostProvider(process.env.BLOCKFROST_KEY);
const wallet = new MeshWallet({
  networkId: 0, fetcher: provider, submitter: provider,
  key: { type: "mnemonic", words: JSON.parse(readFileSync("wallet.json", "utf8")) },
});

const blueprint = JSON.parse(readFileSync("../escrow/plutus.json", "utf8"));
const validator =
  blueprint.validators.find((v) => v.title.endsWith(".spend")) ?? blueprint.validators[0];
const script = { code: applyParamsToScript(validator.compiledCode, []), version: "V3" };
const scriptAddress = serializePlutusScript(script, undefined, 0).address;

const myAddress = await wallet.getChangeAddress();
const myHash = deserializeAddress(myAddress).pubKeyHash;

const utxo = (await provider.fetchAddressUTxOs(scriptAddress)).find(
  (u) => u.input.txHash === LOCK_TX,
);
if (!utxo) throw new Error("Escrow UTxO not found. Wait a minute and try again.");

const utxos = await wallet.getUtxos();
const collateral =
  (await wallet.getCollateral())[0] ??
  utxos.find((u) => u.output.amount.length === 1 && Number(u.output.amount[0].quantity) >= 5000000);

// Same terms as lock.mjs, with vendor = Some(winner from Midnight).
// Limit: the validator requires the new datum to equal the old one except for the vendor,
// so this only works for escrows locked by lock.mjs (milestones 2, 3 and 5 ADA).
const newDatum = mConStr0([
  myHash, myHash, mConStr0([w.winnerPayout]), [2000000, 3000000, 5000000], 0,
]);

const unsigned = await new MeshTxBuilder({ fetcher: provider, submitter: provider })
  .spendingPlutusScriptV3()
  .txIn(utxo.input.txHash, utxo.input.outputIndex, utxo.output.amount, utxo.output.address)
  .txInInlineDatumPresent()
  .txInRedeemerValue(mConStr0([w.winnerPayout])) // SetWinner { vendor }
  .txInScript(script.code)
  .txOut(scriptAddress, utxo.output.amount)
  .txOutInlineDatumValue(newDatum)
  .requiredSignerHash(myHash)
  .txInCollateral(
    collateral.input.txHash, collateral.input.outputIndex,
    collateral.output.amount, collateral.output.address,
  )
  .changeAddress(myAddress)
  .selectUtxosFrom(utxos)
  .complete();

const signed = await wallet.signTx(unsigned);
console.log("Relayed Midnight winner to Cardano. Transaction hash:", await wallet.submitTx(signed));
