// Shared helpers for the Cardano escrow scripts (lock, relay, release, open-tender).
//
// The escrow validator (../escrow/validators/escrow.ak) only accepts a SetWinner or Release
// transaction when the new datum keeps every other field EXACTLY as it was. So nothing here
// hard-codes milestone amounts: lock.mjs takes them from the tender, and relay/release read
// them back from the escrow's current on-chain datum.
import "./env.mjs";
import {
  MeshWallet, BlockfrostProvider, serializePlutusScript, deserializeAddress,
  deserializeDatum, mConStr0, mConStr1, pubKeyAddress, serializeAddressObj,
} from "@meshsdk/core";
import { applyParamsToScript } from "@meshsdk/core-csl";
import { existsSync, readFileSync } from "fs";

export const HEX56 = /^[0-9a-f]{56}$/i;
export const HEX64 = /^[0-9a-f]{64}$/i;
export const API_URL = (process.env.API_URL ?? "http://localhost:8000").replace(/\/$/, "");

export function provider() {
  const key = process.env.BLOCKFROST_KEY;
  if (!key) throw new Error("Set BLOCKFROST_KEY (or BLOCKFROST_PROJECT_ID in backend/.env) first.");
  return new BlockfrostProvider(key);
}

/** A wallet from a JSON file holding the mnemonic word list (wallet.json, auditor.json…). */
export function walletFrom(file, prov) {
  if (!existsSync(file)) throw new Error(`${file} not found in ${process.cwd()}.`);
  return new MeshWallet({
    networkId: 0,
    fetcher: prov,
    submitter: prov,
    key: { type: "mnemonic", words: JSON.parse(readFileSync(file, "utf8")) },
  });
}

export async function keyHashOf(wallet) {
  return deserializeAddress(await wallet.getChangeAddress()).pubKeyHash;
}

export function escrowScript() {
  const blueprint = JSON.parse(readFileSync("../escrow/plutus.json", "utf8"));
  const validator =
    blueprint.validators.find((v) => v.title.endsWith(".spend")) ?? blueprint.validators[0];
  const script = { code: applyParamsToScript(validator.compiledCode, []), version: "V3" };
  return { script, address: serializePlutusScript(script, undefined, 0).address };
}

/** Datum { buyer, auditor, vendor: Option, milestones: List<Int>, paid: Int } as Mesh data. */
export function buildDatum({ buyer, auditor, vendor, milestones, paid }) {
  return mConStr0([
    buyer,
    auditor,
    vendor ? mConStr0([vendor]) : mConStr1([]),
    milestones.map((m) => BigInt(m)),
    BigInt(paid),
  ]);
}

const asInt = (f) => BigInt(f.int);

/** Read the datum fields back from an output's inline datum (CBOR hex). */
export function parseDatum(cborHex) {
  const d = deserializeDatum(cborHex);
  const [buyer, auditor, vendor, milestones, paid] = d.fields ?? [];
  if (!buyer?.bytes || !auditor?.bytes || !vendor || !milestones?.list || paid?.int === undefined) {
    throw new Error("The escrow output's datum does not have the expected shape.");
  }
  const vendorSet = Number(vendor.constructor) === 0;
  return {
    buyer: buyer.bytes,
    auditor: auditor.bytes,
    vendor: vendorSet ? vendor.fields[0].bytes : null,
    milestones: milestones.list.map(asInt),
    paid: Number(asInt(paid)),
  };
}

/** The escrow output created by txHash, with its decoded datum. */
export async function findEscrow(prov, scriptAddress, txHash) {
  const utxo = (await prov.fetchAddressUTxOs(scriptAddress)).find(
    (u) => u.input.txHash === txHash && u.output.plutusData,
  );
  if (!utxo) {
    throw new Error(
      `No escrow output from ${txHash.slice(0, 12)}… at the script address. ` +
        "Wait a minute for it to confirm, or check that this is the LATEST escrow transaction.",
    );
  }
  const lovelace = BigInt(utxo.output.amount.find((a) => a.unit === "lovelace")?.quantity ?? 0);
  return { utxo, lovelace, datum: parseDatum(utxo.output.plutusData) };
}

/** Enterprise (payment-key-only) address for a key hash. The validator checks only the key. */
export function addressForKeyHash(keyHash) {
  return serializeAddressObj(pubKeyAddress(keyHash), 0);
}

/** Collateral for script spends: the wallet's set collateral, or a pure-ADA UTxO of 5+ ADA. */
export async function collateralOf(wallet, utxos) {
  const c =
    (await wallet.getCollateral())[0] ??
    utxos.find((u) => u.output.amount.length === 1 && Number(u.output.amount[0].quantity) >= 5_000_000);
  if (!c) throw new Error("The wallet needs collateral: one UTxO holding only 5+ ADA.");
  return c;
}

export async function fetchTender(id, api = API_URL) {
  const res = await fetch(`${api}/tenders/${id}`);
  if (!res.ok) throw new Error(`Could not load tender ${id} from ${api} (HTTP ${res.status}).`);
  return res.json();
}

export const ada = (lovelace) => (Number(lovelace) / 1_000_000).toLocaleString("en-US", { maximumFractionDigits: 6 });
