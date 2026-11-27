"""HTTP-level role and private-draft checks with an isolated SQLite database."""
import os
from datetime import UTC, datetime, timedelta
os.environ.setdefault('DATABASE_URL', 'sqlite://')
os.environ.setdefault('JWT_SECRET', 'test-only-secret')
import pytest
from fastapi.testclient import TestClient
from sqlalchemy import create_engine
from sqlalchemy.orm import Session
from sqlalchemy.pool import StaticPool
from app.main import app
from app.db.session import Base, get_db
from app.core.security import create_access_token, hash_password
from app.models.user import User
from app.models.tender import Tender

@pytest.fixture
def api():
    engine=create_engine('sqlite://', connect_args={'check_same_thread':False},poolclass=StaticPool)
    Base.metadata.create_all(engine,tables=[Base.metadata.tables[n] for n in ("users","tenders","milestones")])
    with Session(engine) as db:
        for i,role in enumerate(['buyer','vendor','auditor','admin','buyer'],1):
            db.add(User(id=i,email=f'{i}@example.test',full_name=f'Test {role}',role=role,password_hash=hash_password('test-password-only')))
        now=datetime.now(UTC)
        for i,status,owner in [(1,'draft',1),(2,'open',1),(3,'draft',5)]:
            db.add(Tender(id=i,title=f'Tender {i}',status=status,creator_id=owner,budget_lovelace=5000000,bidding_end=now+timedelta(days=1),reveal_end=now+timedelta(days=2)))
        db.commit()
    def override():
        with Session(engine) as db: yield db
    app.dependency_overrides[get_db]=override
    try:
        with TestClient(app) as client: yield client
    finally:
        app.dependency_overrides.pop(get_db,None)
        engine.dispose()

def auth(i,role):
    return {'Authorization':'Bearer '+create_access_token(i,role,f'{i}@example.test')}

@pytest.mark.parametrize('role,i,expected',[('buyer',1,403),('vendor',2,403),('auditor',3,403),('admin',4,200)])
def test_account_list_authorization(api,role,i,expected):
    assert api.get('/admin/users',headers=auth(i,role)).status_code==expected

def test_public_and_private_draft_lists(api):
    assert [x['id'] for x in api.get('/tenders?include_drafts=true').json()]==[2]
    assert {x['id'] for x in api.get('/tenders?creator_id=1',headers=auth(1,'buyer')).json()}=={1,2}
    assert {x['id'] for x in api.get('/tenders?creator_id=1',headers=auth(5,'buyer')).json()}=={2}
    assert {x['id'] for x in api.get('/tenders?include_drafts=true',headers=auth(4,'admin')).json()}=={1,2,3}
    assert api.get('/tenders/1',headers=auth(2,'vendor')).status_code==403
    assert api.get('/tenders/1',headers=auth(1,'buyer')).status_code==200

def test_signup_cannot_assign_privileged_role(api):
    for role in ('buyer','auditor','admin'):
        r=api.post('/auth/register',json={'email':'new@example.test','full_name':'New User','password':'test-password-only','role':role})
        assert r.status_code==403

def test_admin_provisions_account(api):
    body={'email':'new@example.test','full_name':'New Buyer','password':'test-password-only','role':'buyer'}
    assert api.post('/admin/users',headers=auth(2,'vendor'),json=body).status_code==403
    r=api.post('/admin/users',headers=auth(4,'admin'),json=body)
    assert r.status_code==201
    assert r.json()['role']=='buyer' and 'password_hash' not in r.json()
    assert api.post('/admin/users',headers=auth(4,'admin'),json=body).status_code==409

def test_audit_queue_separate_from_admin(api):
    assert api.get('/admin/audit-queue',headers=auth(4,'admin')).status_code==403
    assert api.get('/admin/audit-queue',headers=auth(3,'auditor')).status_code==200

def test_admin_cannot_authorize_payment(api):
    assert api.post('/tenders/1/milestones/0/audit',headers=auth(4,'admin')).status_code==403


def test_auditor_queue_is_filtered_to_assigned_tender(api):
    from app.models.milestone import Milestone
    with next(app.dependency_overrides[get_db]()) as db:
        tender = db.get(Tender, 2)
        tender.status = 'awarded'
        tender.escrow_version = 2
        tender.assigned_auditor_id = 3
        db.add(User(id=6,email='6@example.test',full_name='Other auditor',role='auditor',password_hash='unused'))
        db.add(Milestone(tender_id=2,position=0,amount_lovelace=5000000,status='approved'))
        db.commit()
    assert [x['id'] for x in api.get('/admin/audit-queue',headers=auth(3,'auditor')).json()['items']] == [2]
    assert api.get('/admin/audit-queue',headers=auth(6,'auditor')).json()['items'] == []
    assert api.post('/tenders/2/milestones/0/audit',headers=auth(6,'auditor')).status_code == 403
    assert api.post('/tenders/2/milestones/0/approve',headers=auth(4,'admin')).status_code == 403
