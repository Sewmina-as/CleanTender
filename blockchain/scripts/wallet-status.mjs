// Read-only testnet funding/collateral diagnostic. Never prints seeds or mnemonic words.
import { ada, keyHashOf, provider, walletFrom } from './escrow-common.mjs';
const prov=provider();
const buyer=walletFrom('wallet.json',prov);
const auditor=walletFrom('auditor.json',prov);
const buyerKey=await keyHashOf(buyer), auditorKey=await keyHashOf(auditor);
if(buyerKey===auditorKey) throw new Error('Buyer and auditor keys must be different.');
const utxos=await buyer.getUtxos();
const values=utxos.map(u=>({amount:BigInt(u.output.amount.find(a=>a.unit==='lovelace')?.quantity??0),pure:u.output.amount.length===1}));
console.log('Funding address:',await buyer.getChangeAddress());
console.log('Auditor address:',await auditor.getChangeAddress());
console.log('Spendable ADA total:',ada(values.reduce((a,u)=>a+u.amount,0n)));
console.log('UTxOs:',values.length,'pure ADA collateral candidates (5+ ADA):',values.filter(u=>u.pure&&u.amount>=5_000_000n).length);
