"""Data model for government support measures."""

from dataclasses import asdict, dataclass
from datetime import date
from typing import Any, Dict, List, Optional


@dataclass
class SupportMeasure:
    """A normalized record describing a government support measure.

    Required fields describe the offer and eligibility. Dates, source URL,
    and contact details are optional because a source may not publish them.
    """

    name: str
    description: str
    region: str
    business_categories: List[str]
    conditions: str
    application_deadline: Optional[date] = None
    source_url: Optional[str] = None
    contact_info: Optional[str] = None

    def __post_init__(self) -> None:
        required_text = {
            "name": self.name,
            "description": self.description,
            "region": self.region,
            "conditions": self.conditions,
        }
        for field_name, value in required_text.items():
            if not isinstance(value, str) or not value.strip():
                raise ValueError(f"{field_name} must be a non-empty string")

        if not self.business_categories:
            raise ValueError("business_categories must contain at least one category")
        if any(not isinstance(item, str) or not item.strip() for item in self.business_categories):
            raise ValueError("business_categories must contain non-empty strings")

        if self.application_deadline is not None and not isinstance(self.application_deadline, date):
            raise TypeError("application_deadline must be a date or None")

    def to_dict(self) -> Dict[str, Any]:
        """Return a JSON-friendly representation of this support measure."""
        result = asdict(self)
        if self.application_deadline is not None:
            result["application_deadline"] = self.application_deadline.isoformat()
        return result
