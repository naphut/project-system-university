from abc import ABC, abstractmethod
from typing import Dict, Any, Optional
import uuid
from datetime import datetime, timezone

class PaymentResult:
    def __init__(self, success: bool, transaction_id: str, message: str, raw_response: Optional[Dict[str, Any]] = None):
        self.success = success
        self.transaction_id = transaction_id
        self.message = message
        self.raw_response = raw_response or {}

class PaymentProvider(ABC):
    @abstractmethod
    def process_charge(self, amount: float, currency: str, description: str, metadata: Optional[Dict[str, Any]] = None) -> PaymentResult:
        pass

    @abstractmethod
    def verify_transaction(self, transaction_id: str) -> PaymentResult:
        pass

class MockPaymentProvider(PaymentProvider):
    """
    Development/Simulation Payment Provider.
    Simulates successful or declined bank transactions without external API network calls.
    """
    def process_charge(self, amount: float, currency: str = "USD", description: str = "", metadata: Optional[Dict[str, Any]] = None) -> PaymentResult:
        if amount <= 0:
            return PaymentResult(success=False, transaction_id="", message="Invalid charge amount.")
        
        tx_id = f"MOCK-TXN-{uuid.uuid4().hex[:12].upper()}"
        return PaymentResult(
            success=True,
            transaction_id=tx_id,
            message="Payment processed successfully in development simulation mode.",
            raw_response={
                "provider": "MockPaymentProvider",
                "mode": "DEVELOPMENT_SIMULATION",
                "amount": amount,
                "currency": currency,
                "timestamp": datetime.now(timezone.utc).isoformat()
            }
        )

    def verify_transaction(self, transaction_id: str) -> PaymentResult:
        return PaymentResult(
            success=True,
            transaction_id=transaction_id,
            message="Verified transaction in simulation mode."
        )

class ABAPayWayProvider(PaymentProvider):
    """Stub implementation for future ABA PayWay integration."""
    def process_charge(self, amount: float, currency: str, description: str, metadata: Optional[Dict[str, Any]] = None) -> PaymentResult:
        raise NotImplementedError("ABA PayWay gateway credentials not configured in production environment.")

    def verify_transaction(self, transaction_id: str) -> PaymentResult:
        raise NotImplementedError("ABA PayWay gateway verification not configured.")

class StripeProvider(PaymentProvider):
    """Stub implementation for future Stripe integration."""
    def process_charge(self, amount: float, currency: str, description: str, metadata: Optional[Dict[str, Any]] = None) -> PaymentResult:
        raise NotImplementedError("Stripe secret key not configured.")

    def verify_transaction(self, transaction_id: str) -> PaymentResult:
        raise NotImplementedError("Stripe webhook verification not configured.")

# Default singleton instance
payment_provider = MockPaymentProvider()
