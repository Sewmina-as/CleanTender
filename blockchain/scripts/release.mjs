import "./env.mjs";
import {
  MeshWallet, BlockfrostProvider, MeshTxBuilder,
  serializePlutusScript, deserializeAddress, mConStr0, mConStr1,
} from "@meshsdk/core";
import { applyParamsToScript } from "@meshsdk/core-csl";
import { readFileSync } from "fs";

// Set these in the terminal before running (see the commands below)
const PREV_TX = process.env.PREV_TX; // hash of the previous transaction
const PAID = Number(process.env.PAID); // milestones already released: 0, 1 or 2
const MILESTONES = [2000000, 3000000, 5000000]; // must match the locked datum

if (!process.env.BLOCKFROST_KEY || !PREV_TX || Number.isNaN(PAID)) {
  throw new Error("Set BLOCKFROST_KEY, PREV_TX and PAID first.");
}

const provider = new BlockfrostProvider(process.env.BLOCKFROST_KEY);
const wallet = new MeshWallet({
  networkId: 0, fetcher: provider, submitter: provider,
  key: { type: "mnemonic", words: JSON.parse(readFileSync("wallet.json", "utf8")) },
});
const vendorWallet = new MeshWallet({
  networkId: 0,
  key: { type: "mnemonic", words: JSON.parse(readFileSync("vendor.json", "utf8")) },
});

// Load the compiled escrow validator
const blueprint = JSON.parse(readFileSync("../escrow/plutus.json", "utf8"));
const validator =
  blueprint.validators.find((v) => v.title.endsWith(".spend")) ?? blueprint.validators[0];
const script = { code: applyParamsToScript(validator.compiledCode, []), version: "V3" };
const scriptAddress = serializePlutusScript(script, undefined, 0).address;

const myAddress = await wallet.getChangeAddress();
const myHash = deserializeAddress(myAddress).pubKeyHash;
const vendorAddress = await vendorWallet.getChangeAddress();
const vendorHash = deserializeAddress(vendorAddress).pubKeyHash;

// Find the escrow UTxO created by the previous transaction
const utxo = (await provider.fetchAddressUTxOs(scriptAddress)).find(
  (u) => u.input.txHash === PREV_TX,
);
if (!utxo) throw new Error("Escrow UTxO not found. Wait a minute and try again.");

const locked = Number(utxo.output.amount.find((a) => a.unit === "lovelace").quantity);
const payout = MILESTONES[PAID];
const remaining = locked - payout;
const isLast = PAID + 1 === MILESTONES.length;

const utxos = await wallet.getUtxos();
const collateral =
  (await wallet.getCollateral())[0] ??
  utxos.find((u) => u.output.amount.length === 1 && Number(u.output.amount[0].quantity) >= 5000000);

// Datum for the remaining funds: same terms, paid + 1
const newDatum = mConStr0([myHash, myHash, mConStr0([vendorHash]), MILESTONES, PAID + 1]);

let b = new MeshTxBuilder({ fetcher: provider, submitter: provider })
  .spendingPlutusScriptV3()
  .txIn(utxo.input.txHash, utxo.input.outputIndex, utxo.output.amount, utxo.output.address)
  .txInInlineDatumPresent()
  .txInRedeemerValue(mConStr1([])) // Release
  .txInScript(script.code)
  .txOut(vendorAddress, [{ unit: "lovelace", quantity: String(payout) }]);

// Keep the rest locked, unless this was the last milestone
if (!isLast) {
  b = b
    .txOut(scriptAddress, [{ unit: "lovelace", quantity: String(remaining) }])
    .txOutInlineDatumValue(newDatum);
}

const unsigned = await b
  .requiredSignerHash(myHash)
  .txInCollateral(
    collateral.input.txHash, collateral.input.outputIndex,
    collateral.output.amount, collateral.output.address,
  )
  .changeAddress(myAddress)
  .selectUtxosFrom(utxos)
  .complete();

const signed = await wallet.signTx(unsigned);
const hash = await wallet.submitTx(signed);
console.log(`Released milestone ${PAID + 1} (${payout} lovelace). Transaction hash:`, hash);