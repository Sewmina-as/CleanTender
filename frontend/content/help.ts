export const questions = [
 ['Accounts','How do I get an account?','Vendors can register. Buyers, auditors and administrators need a provisioned account. Local demo profiles are only available when the operator enables demo mode.','/guide'],
 ['Accounts','Wrong dashboard or old session after logout','Sign out all sessions and sign in again. If the API is unreachable, local sign-out clears this tab but cannot revoke server sessions. Use independent browser profiles for multiple demo users. Do not clear private bid receipts until you have backed them up.','/guide/vendor'],
 ['Wallets','My wallet is not detected','Install and unlock a compatible Cardano extension, allow access to the site and reopen the wallet selector. In private browsing, extension permission may need to be enabled.','/guide/vendor#step-3'],
 ['Wallets','Switch wallet to Cardano testnet / Mainnet not supported','Choose Cardano Preprod in the extension, not Mainnet or Preview. The connector checks the network ID but cannot distinguish both testnets using CIP-30 alone.','/guide/vendor#step-3'],
 ['Wallets','Does a buyer need to connect a wallet?','No. The MVP uses platform-managed testnet funding and signing wallets. The vendor uses a payout identity. Never upload wallet recovery phrases.','/privacy'],
 ['Bids','Who can see my bid price?','During bidding, public records show commitments and bidder keys rather than prices. The amount becomes public after a valid reveal. Keep your private receipt secure.','/guide/vendor#step-4'],
 ['Bids','I lost my bid receipt','Import the saved version 3 JSON file from Private bid receipts or the reveal form. Without the original secret and price, a sealed bid cannot be reconstructed. Do not share your receipt.','/guide/vendor#step-5'],
 ['Bids','I missed the reveal deadline','A bid without a valid reveal cannot win. Online bidding and reveal may close earlier than the listed deadline to allow proof generation.','/guide/vendor#step-5'],
 ['Accounts','How do I edit my profile or change my password?','Open the account menu and choose My account. Changing a password invalidates existing sessions. Contact an administrator for email and role changes.','/account'],
 ['Transactions','The auditor requested changes','Open the awarded contract, review the requested correction and coordinate a new delivery with the supplier. Payment requires both approvals.','/guide/buyer'],
 ['Contracts','How do I find out who won?','After a recorded award, authorized participants can see the linked winning supplier in the contract workspace. Older anonymous bids may not be linked.','/guide/buyer'],
 ['Contracts','How do I submit work?','Open My contracts as the winning vendor, choose Deliverables, select a pending milestone and submit a description and optional evidence. Wait for buyer review.','/guide/vendor'],
 ['Safety','Can I use real ADA?','No. This is a testnet hackathon prototype. No real-money procurement or production guarantees are provided.','/privacy'],
] as const;
export const groups=['All','Accounts','Wallets','Bids','Transactions','Contracts','Safety'];
