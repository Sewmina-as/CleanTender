import "./env.mjs";
import {
  MeshWallet, BlockfrostProvider, MeshTxBuilder,
  serializePlutusScript, deserializeAddress, mConStr0, mConStr1,
} from "@meshsdk/core";
import { applyParamsToScript } from "@meshsdk/core-csl";
import { readFileSync } from "fs";

const provider = new BlockfrostProvider(process.env.BLOCKFROST_KEY);
const words = JSON.parse(readFileSync("wallet.json", "utf8"));
const wallet = new MeshWallet({
  networkId: 0,
  fetcher: provider,
  submitter: provider,
  key: { type: "mnemonic", words },
});

// Load the compiled validator from the Aiken blueprint
const blueprint = JSON.parse(readFileSync("../escrow/plutus.json", "utf8"));
const validator =
  blueprint.validators.find((v) => v.title.endsWith(".spend")) ??
  blueprint.validators[0];
const script = {
  code: applyParamsToScript(validator.compiledCode, []),
  version: "V3",
};
const scriptAddress = serializePlutusScript(script, undefined, 0).address;
console.log("Escrow script address:", scriptAddress);

// Datum: buyer, auditor, vendor (None for now), milestones, paid
const myAddress = await wallet.getChangeAddress();
const myHash = deserializeAddress(myAddress).pubKeyHash;
const datum = mConStr0([
  myHash,                       // buyer
  myHash,                       // auditor (same key for this first test)
  mConStr1([]),                 // vendor = None
  [2000000, 3000000, 5000000],  // milestones in lovelace (2 + 3 + 5 = 10 ADA)
  0,                            // paid = 0
]);

const utxos = await wallet.getUtxos();
const txBuilder = new MeshTxBuilder({ fetcher: provider, submitter: provider });
const unsigned = await txBuilder
  .txOut(scriptAddress, [{ unit: "lovelace", quantity: "10000000" }])
  .txOutInlineDatumValue(datum)
  .changeAddress(myAddress)
  .selectUtxosFrom(utxos)
  .complete();

const signed = await wallet.signTx(unsigned);
const hash = await wallet.submitTx(signed);
console.log("Locked 10 test ADA in escrow. Transaction hash:", hash);