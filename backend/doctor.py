"""Fail closed when the local testnet stack is missing required configuration."""
from pathlib import Path
import json
from sqlalchemy import text
from app.core.config import settings
from app.db.session import engine, SessionLocal
from app.models.user import User

errors=[]
root=Path(__file__).resolve().parent.parent
if not settings.midnight_mode: errors.append('WINNER_SOURCE must be midnight for the dual-chain testnet workflow.')
if not settings.blockfrost_project_id.startswith('preprod') or 'XXXX' in settings.blockfrost_project_id:
    errors.append('Set a valid Cardano preprod Blockfrost project ID.')
if 'preprod' not in settings.blockfrost_base_url: errors.append('Use Cardano preprod, not mainnet.')
for name in ['admin_api_key','jwt_secret']:
    value=getattr(settings,name)
    if len(value)<32 or 'change-me' in value: errors.append(f'Configure {name.upper()} with a unique random secret.')
if settings.admin_api_key == settings.jwt_secret: errors.append('Admin and JWT secrets must differ.')
for name in ['open_tender_command','relayer_read_command','relayer_relay_command','refund_command','release_command','midnight_bid_command','midnight_reveal_command']:
    if not getattr(settings,name).strip(): errors.append(f'Configure {name.upper()}.')
work=Path(settings.relayer_workdir)
if not (work/'open-tender.mjs').exists(): errors.append('RELAYER_WORKDIR must point to this release\'s blockchain/scripts folder.')
else:
    wallets=[]
    for file in ['wallet.json','auditor.json']:
        try:
            value=json.loads((work/file).read_text(encoding='utf8'))
            if not isinstance(value,list) or len(value) not in [12,15,18,21,24] or not all(isinstance(x,str) and x.strip() for x in value): raise ValueError()
            wallets.append(value)
        except (OSError,ValueError): errors.append(f'Create a fresh testnet {file} locally; never upload it.')
    if len(wallets)==2 and wallets[0]==wallets[1]: errors.append('Use different platform and auditor wallets.')
    if not (work.parent/'escrow-v2'/'plutus.json').exists(): errors.append('Run aiken check and aiken build in blockchain/escrow-v2.')
try:
    with engine.connect() as conn: conn.execute(text('SELECT 1'))
    with SessionLocal() as db:
        auditor=db.get(User,settings.auditor_user_id) if settings.auditor_user_id else None
        if not auditor or auditor.role!='auditor': errors.append('AUDITOR_USER_ID must identify an existing auditor account.')
except Exception: errors.append('Database not ready; check DATABASE_URL and apply migrations.')
for error in errors: print('ERROR:',error)
if errors: raise SystemExit(1)
print('Local configuration checks passed. Live wallet funding, Midnight sync and contracts must still be verified.')
