import httpx
import pytest

from app.services.cardano import (
    BlockfrostClient,
    CardanoError,
    Constr,
    decode_plutus_cbor,
    parse_escrow_datum,
    plutus_from_json,
)

BUYER = bytes(range(28))
AUDITOR = bytes(range(28, 56))
VENDOR = bytes(range(60, 88))
# Constr 0 [buyer, auditor, Constr 1 [] (no vendor), [1000, 2000], paid_count]
NO_VENDOR = (
    "d8799f581c" + BUYER.hex() + "581c" + AUDITOR.hex() + "d87a80" + "9f1903e81907d0ff" + "ff"
)


def datum_hex(paid: int, vendor: bytes | None = None) -> str:
    vendor_part = "d8799f581c" + vendor.hex() + "ff" if vendor else "d87a80"
    return (
        "d8799f581c"
        + BUYER.hex()
        + "581c"
        + AUDITOR.hex()
        + vendor_part
        + "9f1903e81907d0ff"
        + f"{paid:02x}"
        + "ff"
    )


def test_decode_escrow_datum_without_vendor():
    d = parse_escrow_datum(decode_plutus_cbor(datum_hex(0)))
    assert d.buyer_hash == BUYER.hex() and d.auditor_hash == AUDITOR.hex()
    assert d.vendor_hash is None and d.milestones == (1000, 2000) and d.paid_count == 0


def test_decode_escrow_datum_with_vendor_and_paid_count():
    d = parse_escrow_datum(decode_plutus_cbor(datum_hex(1, VENDOR)))
    assert d.vendor_hash == VENDOR.hex() and d.paid_count == 1


def test_json_and_cbor_forms_agree():
    as_json = {
        "constructor": 0,
        "fields": [
            {"bytes": BUYER.hex()},
            {"bytes": AUDITOR.hex()},
            {"constructor": 1, "fields": []},
            {"list": [{"int": 1000}, {"int": 2000}]},
            {"int": 0},
        ],
    }
    assert parse_escrow_datum(plutus_from_json(as_json)) == parse_escrow_datum(
        decode_plutus_cbor(datum_hex(0))
    )


def test_other_shapes_are_not_escrow_datums():
    assert parse_escrow_datum(Constr(0, (b"x",))) is None
    assert parse_escrow_datum(5) is None
    with pytest.raises(CardanoError):
        decode_plutus_cbor("d879")  # truncated


def make_client(paid: int) -> BlockfrostClient:
    lock_tx, now_tx, address = "aa" * 32, "bb" * 32, "addr_test1wescrow"
    other = datum_hex(0).replace(BUYER.hex(), bytes(range(100, 128)).hex())

    def handler(request: httpx.Request) -> httpx.Response:
        assert request.headers["project_id"] == "fake-project"
        path = request.url.path
        if path.endswith(f"/txs/{lock_tx}/utxos"):
            return httpx.Response(
                200, json={"outputs": [{"address": address, "inline_datum": datum_hex(0)}]}
            )
        if path.endswith(f"/addresses/{address}/utxos"):
            return httpx.Response(
                200,
                json=[
                    {"tx_hash": "cc" * 32, "inline_datum": other},  # another tender's escrow
                    {"tx_hash": now_tx, "inline_datum": datum_hex(paid)},
                    {"tx_hash": "dd" * 32, "inline_datum": None},  # plain UTxO
                ],
            )
        return httpx.Response(404, json={})

    return BlockfrostClient(
        "fake-project", "https://blockfrost.invalid/api/v0", transport=httpx.MockTransport(handler)
    )


def test_find_escrow_state_picks_this_tenders_utxo():
    with make_client(paid=1) as client:
        state = client.find_escrow_state("aa" * 32, BUYER.hex())
    assert state is not None
    assert (state.paid_count, state.utxo_tx_hash, state.address) == (
        1,
        "bb" * 32,
        "addr_test1wescrow",
    )


def test_find_escrow_state_unknown_tx_and_wrong_buyer():
    with make_client(paid=0) as client:
        assert client.find_escrow_state("aa" * 32, "00" * 28) is None
        with pytest.raises(CardanoError):
            client.find_escrow_state("ff" * 32)
