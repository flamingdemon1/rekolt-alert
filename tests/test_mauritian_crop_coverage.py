import pytest

from backend.app.services.conversation_service import (
    InMemoryConversationStore,
    VoiceConversationService,
)
from backend.app.services.crop_reference import crop_reference


@pytest.mark.parametrize(
    ("transcript", "alias"),
    [
        ("Atann mo pe koz lor pima", "pima"),
        ("Mo pied coco inn sek", "pied coco"),
        ("Mo pie koko inn sek", "pie koko"),
        ("Bopie koko inn sek", "koko"),
        ("Mo bann plant tomante pe gagn fey zonn", "tomante"),
        ("Mo papay inn gagn tas", "papay"),
        ("Kan mo ouver lexi la, anndan li nwar", "lexi"),
        ("Mo pie lisi pe sek", "lisi"),
    ],
)
def test_mauritian_crop_aliases(transcript, alias):
    assert crop_reference(transcript)["name"] == alias


def test_census_record_does_not_claim_growing_guidance():
    reference = crop_reference("Mo pied coco inn sek")
    assert "Census_Report_CA2024" in reference["source"]
    assert "crop_cycle_in_french" not in reference


def test_serious_injury_referral_uses_verified_number_without_provider():
    service = VoiceConversationService(client=None, store=InMemoryConversationStore())
    result = service.respond("Mo finn blese", language="mfe")
    assert "SAMU lor 114" in result.reply_text
    assert result.reply_language == "mfe"
    assert not service.store.history(result.case_id)


@pytest.mark.parametrize("transcript", ["Ena voler kot mwa", "Pena voler kot moi"])
def test_possible_intruder_gets_conditional_police_referral(transcript):
    service = VoiceConversationService(client=None, store=InMemoryConversationStore())
    result = service.respond(transcript, language="mfe")
    assert result.confirmed_transcript == transcript
    assert result.reply_text.startswith("Si ena enn voler")
    assert "999" in result.reply_text
    assert not service.store.history(result.case_id)
