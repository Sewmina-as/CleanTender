"""Read-only Blockfrost client for the escrow. The backend never signs Cardano transactions.

Escrow datum: Constr 0 [buyer_hash, auditor_hash, vendor_option, milestone_list, paid_count]
vendor_option: Constr 1 [] = none, Constr 0 [hash] = some.
"""

import logging
from dataclasses import dataclass
from typing import Any

import httpx

logger = logging.getLogger(__name__)

MAX_PAGES = 20


class CardanoError(Exception):
    pass


class CardanoNotFound(CardanoError):
    pass


# ---------------------------------------------------------------- Plutus data


@dataclass(frozen=True)
class Constr:
    alt: int
    fields: tuple[Any, ...]


class _Cbor:
    """Minimal CBOR reader for Plutus data (ints, bytes, lists, maps, constructor tags)."""

    def __init__(self, data: bytes) -> None:
        self.data = data
        self.pos = 0

    def _byte(self) -> int:
        if self.pos >= len(self.data):
            raise CardanoError("truncated CBOR")
        b = self.data[self.pos]
        self.pos += 1
        return b

    def _take(self, n: int) -> bytes:
        if self.pos + n > len(self.data):
            raise CardanoError("truncated CBOR")
        chunk = self.data[self.pos : self.pos + n]
        self.pos += n
        return chunk

    def _arg(self, info: int) -> int:
        if info < 24:
            return info
        if info in (24, 25, 26, 27):
            return int.from_bytes(self._take(1 << (info - 24)), "big")
        raise CardanoError("unsupported CBOR length")

    def _peek_break(self) -> bool:
        if self.pos < len(self.data) and self.data[self.pos] == 0xFF:
            self.pos += 1
            return True
        return False

    def decode(self) -> Any:  # noqa: C901
        head = self._byte()
        major, info = head >> 5, head & 0x1F
        if major == 0:
            return self._arg(info)
        if major == 1:
            return -1 - self._arg(info)
        if major in (2, 3):
            if info == 31:
                parts = b""
                while not self._peek_break():
                    parts += self.decode()
                return parts
            raw = self._take(self._arg(info))
            return raw if major == 2 else raw.decode("utf-8")
        if major == 4:
            items: list[Any] = []
            if info == 31:
                while not self._peek_break():
                    items.append(self.decode())
            else:
                items = [self.decode() for _ in range(self._arg(info))]
            return items
        if major == 5:
            pairs: list[tuple[Any, Any]] = []
            if info == 31:
                while not self._peek_break():
                    pairs.append((self.decode(), self.decode()))
            else:
                pairs = [(self.decode(), self.decode()) for _ in range(self._arg(info))]
            return pairs
        if major == 6:
            tag = self._arg(info)
            value = self.decode()
            if 121 <= tag <= 127:
                return Constr(tag - 121, tuple(value))
            if 1280 <= tag <= 1400:
                return Constr(tag - 1280 + 7, tuple(value))
            if tag == 102:
                return Constr(value[0], tuple(value[1]))
            if tag == 2:
                return int.from_bytes(value, "big")
            if tag == 3:
                return -1 - int.from_bytes(value, "big")
            raise CardanoError(f"unsupported CBOR tag {tag}")
        raise CardanoError("unsupported CBOR item")


def decode_plutus_cbor(hex_string: str) -> Any:
    try:
        return _Cbor(bytes.fromhex(hex_string)).decode()
    except ValueError as exc:
        raise CardanoError("datum is not valid hex/CBOR") from exc


def plutus_from_json(value: Any) -> Any:
    """Blockfrost /scripts/datum JSON ({constructor, fields} / {int} / {bytes} / {list})."""
    if isinstance(value, dict):
        if "constructor" in value:
            return Constr(
                int(value["constructor"]), tuple(plutus_from_json(f) for f in value["fields"])
            )
        if "int" in value:
            return int(value["int"])
        if "bytes" in value:
            return bytes.fromhex(value["bytes"])
        if "list" in value:
            return [plutus_from_json(v) for v in value["list"]]
        if "map" in value:
            return [(plutus_from_json(m["k"]), plutus_from_json(m["v"])) for m in value["map"]]
    raise CardanoError("unrecognised datum JSON")


@dataclass(frozen=True)
class EscrowDatum:
    buyer_hash: str
    auditor_hash: str
    vendor_hash: str | None
    milestones: tuple[Any, ...]
    paid_count: int


def parse_escrow_datum(data: Any) -> EscrowDatum | None:
    """Return the escrow datum, or None if `data` is not shaped like one."""
    if not isinstance(data, Constr) or data.alt != 0 or len(data.fields) != 5:
        return None
    buyer, auditor, vendor, milestones, paid = data.fields
    if not (isinstance(buyer, bytes) and isinstance(auditor, bytes)):
        return None
    if not isinstance(milestones, list) or not isinstance(paid, int):
        return None
    vendor_hash: str | None = None
    if isinstance(vendor, Constr) and vendor.alt == 0 and len(vendor.fields) == 1:
        if not isinstance(vendor.fields[0], bytes):
            return None
        vendor_hash = vendor.fields[0].hex()
    elif not (isinstance(vendor, Constr) and vendor.alt == 1 and not vendor.fields):
        return None
    return EscrowDatum(buyer.hex(), auditor.hex(), vendor_hash, tuple(milestones), paid)


@dataclass(frozen=True)
class EscrowState:
    address: str
    utxo_tx_hash: str
    datum: EscrowDatum

    @property
    def paid_count(self) -> int:
        return self.datum.paid_count


# ---------------------------------------------------------------- client


class BlockfrostClient:
    def __init__(
        self,
        project_id: str,
        base_url: str,
        timeout: float = 15.0,
        transport: httpx.BaseTransport | None = None,
    ) -> None:
        self._client = httpx.Client(
            base_url=base_url.rstrip("/") + "/",
            headers={"project_id": project_id},
            timeout=timeout,
            transport=transport,
        )

    def close(self) -> None:
        self._client.close()

    def __enter__(self) -> "BlockfrostClient":
        return self

    def __exit__(self, *_: object) -> None:
        self.close()

    def _get(self, path: str, params: dict[str, Any] | None = None) -> Any:
        try:
            response = self._client.get(path.lstrip("/"), params=params)
        except httpx.HTTPError as exc:
            raise CardanoError(f"Blockfrost request failed: {type(exc).__name__}") from exc
        if response.status_code == 404:
            raise CardanoNotFound(path)
        if response.status_code >= 400:
            raise CardanoError(f"Blockfrost returned HTTP {response.status_code}")
        return response.json()

    def get_transaction(self, tx_hash: str) -> dict[str, Any]:
        return self._get(f"txs/{tx_hash}")

    def get_tx_utxos(self, tx_hash: str) -> dict[str, Any]:
        return self._get(f"txs/{tx_hash}/utxos")

    def get_address_utxos(self, address: str) -> list[dict[str, Any]]:
        utxos: list[dict[str, Any]] = []
        for page in range(1, MAX_PAGES + 1):
            try:
                batch = self._get(f"addresses/{address}/utxos", {"page": page, "count": 100})
            except CardanoNotFound:
                return utxos  # address never used
            utxos.extend(batch)
            if len(batch) < 100:
                break
        return utxos

    def get_datum_json(self, datum_hash: str) -> Any:
        return self._get(f"scripts/datum/{datum_hash}")["json_value"]

    def _datum_of(self, utxo: dict[str, Any]) -> EscrowDatum | None:
        try:
            if utxo.get("inline_datum"):
                return parse_escrow_datum(decode_plutus_cbor(utxo["inline_datum"]))
            if utxo.get("data_hash"):
                return parse_escrow_datum(plutus_from_json(self.get_datum_json(utxo["data_hash"])))
        except CardanoNotFound:
            return None
        return None

    def find_escrow_state(
        self, escrow_tx: str, expected_buyer_hash: str | None = None
    ) -> EscrowState | None:
        """Current escrow UTxO for the tender that was locked by `escrow_tx`.

        The escrow address and the initial datum come from the lock transaction. The current
        UTxO is the one at that address with the same buyer, auditor and milestone list
        (several tenders can share one script address).
        """
        outputs = self.get_tx_utxos(escrow_tx).get("outputs", [])
        initial: EscrowDatum | None = None
        address: str | None = None
        for out in outputs:
            datum = self._datum_of(out)
            if datum is not None:
                initial, address = datum, out["address"]
                break
        if initial is None or address is None:
            return None
        if expected_buyer_hash and initial.buyer_hash != expected_buyer_hash.lower():
            logger.warning("escrow buyer hash does not match the tender's buyer_key_hash")
            return None
        best: EscrowState | None = None
        for utxo in self.get_address_utxos(address):
            datum = self._datum_of(utxo)
            if (
                datum is None
                or datum.buyer_hash != initial.buyer_hash
                or datum.auditor_hash != initial.auditor_hash
                or datum.milestones != initial.milestones
            ):
                continue
            state = EscrowState(address, utxo["tx_hash"], datum)
            if best is None or state.paid_count > best.paid_count:
                best = state
        return best
