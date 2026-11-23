// Set the Midnight winner on the Cardano escrow (redeemer SetWinner).
//
//   node relay.mjs <escrow_tx> [winner_file]
//
// The backend worker runs this after the reveal window closes. The new datum is the escrow's CURRENT
// datum with only `vendor` filled in — the validator rejects any other change — so it works for every
// budget and milestone plan (the old version assumed 2 + 3 + 5 ADA).
import { MeshTxBuilder, mConStr0 } from "@meshsdk/core";
import { readFileSync } from "fs";
import {
  HEX56, HEX64, ada, buildDatum, collateralOf, escrowScript, findEscrow, keyHashOf, provider, walletFrom,
} from "./escrow-common.mjs";

const LOCK_TX = process.argv[2] ?? process.env.LOCK_TX;
const WINNER_FILE = process.argv[3] ?? "winner.json";
if (!HEX64.test(LOCK_TX ?? "")) throw new Error("The escrow transaction hash must be 64 hex characters.");

// 1. Midnight's result
const w = JSON.parse(readFileSync(WINNER_FILE, "utf8"));
if (!w.hasWinner) throw new Error("Midnight reports no winner.");
if (!HEX56.test(w.winnerPayout ?? "")) throw new Error("Bad winner key in the winner file.");
if (!w.revealClosed && process.env.FORCE !== "1") {
  throw new Error("The reveal window was still open when the winner file was written.");
}
const winner = w.winnerPayout.toLowerCase();
console.log(`Midnight winner: bid ${w.lowestBid}, payout key ${winner}`);

// 2. The escrow as it is on chain now
const prov = provider();
const wallet = walletFrom("wallet.json", prov);
const myHash = await keyHashOf(wallet);
const { script, address } = escrowScript();
const { utxo, lovelace, datum } = await findEscrow(prov, address, LOCK_TX);

if (datum.vendor) {
  if (datum.vendor === winner) {
    // Already done (e.g. a retry after a timeout). Report the existing state instead of failing.
    throw new Error(`The escrow already names this winner. Nothing to do.`);
  }
  throw new Error(`The escrow already names a different vendor (${datum.vendor.slice(0, 10)}…).`);
}
if (datum.buyer !== myHash) throw new Error("wallet.json is not the buyer recorded in this escrow.");
console.log(`Escrow holds ${ada(lovelace)} ADA, milestones ${datum.milestones.map(ada).join(" + ")} ADA`);

// 3. Same terms, vendor = Some(winner)
const newDatum = buildDatum({ ...datum, vendor: winner });
const utxos = await wallet.getUtxos();
const collateral = await collateralOf(wallet, utxos);

const unsigned = await new MeshTxBuilder({ fetcher: prov, submitter: prov })
  .spendingPlutusScriptV3()
  .txIn(utxo.input.txHash, utxo.input.outputIndex, utxo.output.amount, utxo.output.address)
  .txInInlineDatumPresent()
  .txInRedeemerValue(mConStr0([winner])) // SetWinner { vendor }
  .txInScript(script.code)
  .txOut(address, utxo.output.amount)
  .txOutInlineDatumValue(newDatum)
  .requiredSignerHash(myHash)
  .txInCollateral(
    collateral.input.txHash, collateral.input.outputIndex,
    collateral.output.amount, collateral.output.address,
  )
  .changeAddress(await wallet.getChangeAddress())
  .selectUtxosFrom(utxos)
  .complete();

const signed = await wallet.signTx(unsigned);
console.log("Relayed Midnight winner to Cardano. Transaction hash:", await wallet.submitTx(signed));
