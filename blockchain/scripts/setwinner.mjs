import {
  MeshWallet, BlockfrostProvider, MeshTxBuilder,
  serializePlutusScript, deserializeAddress, mConStr0, mConStr1,
} from "@meshsdk/core";
import { applyParamsToScript } from "@meshsdk/core-csl";
import { readFileSync } from "fs";

const LOCK_TX = "afb9068399f2fa485f1aa0e09292ec10a183d84b9e368faaa1645b426e02b53a";

const provider = new BlockfrostProvider(process.env.BLOCKFROST_KEY);
const wallet = new MeshWallet({
  networkId: 0, fetcher: provider, submitter: provider,
  key: { type: "mnemonic", words: JSON.parse(readFileSync("wallet.json", "utf8")) },
});
const vendorWallet = new MeshWallet({
  networkId: 0,
  key: { type: "mnemonic", words: JSON.parse(readFileSync("vendor.json", "utf8")) },
});

const blueprint = JSON.parse(readFileSync("../escrow/plutus.json", "utf8"));
const validator =
  blueprint.validators.find((v) => v.title.endsWith(".spend")) ?? blueprint.validators[0];
const script = { code: applyParamsToScript(validator.compiledCode, []), version: "V3" };
const scriptAddress = serializePlutusScript(script, undefined, 0).address;

const myAddress = await wallet.getChangeAddress();
const myHash = deserializeAddress(myAddress).pubKeyHash;
const vendorHash = deserializeAddress(await vendorWallet.getChangeAddress()).pubKeyHash;

const scriptUtxos = await provider.fetchAddressUTxOs(scriptAddress);
const utxo = scriptUtxos.find((u) => u.input.txHash === LOCK_TX);
if (!utxo) throw new Error("Escrow UTxO not found. Wait a minute and try again.");

const utxos = await wallet.getUtxos();
const collateral =
  (await wallet.getCollateral())[0] ??
  utxos.find((u) => u.output.amount.length === 1 && Number(u.output.amount[0].quantity) >= 5000000);

// New datum: same terms, vendor = Some(vendorHash)
const newDatum = mConStr0([
  myHash, myHash, mConStr0([vendorHash]), [2000000, 3000000, 5000000], 0,
]);

const txBuilder = new MeshTxBuilder({ fetcher: provider, submitter: provider });
const unsigned = await txBuilder
  .spendingPlutusScriptV3()
  .txIn(utxo.input.txHash, utxo.input.outputIndex, utxo.output.amount, utxo.output.address)
  .txInInlineDatumPresent()
  .txInRedeemerValue(mConStr0([vendorHash])) // SetWinner { vendor }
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
console.log("Winner set. Transaction hash:", await wallet.submitTx(signed));