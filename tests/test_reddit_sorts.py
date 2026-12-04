import os, sys
from datetime import datetime, timezone
sys.path.insert(0, os.path.dirname(os.path.dirname(os.path.abspath(__file__))))
from backend import reddit_sorts as r


def test_hot_newer_beats_older_same_score():
    a = r.hot(100, 0, datetime(2026, 1, 1, tzinfo=timezone.utc))
    b = r.hot(100, 0, datetime(2026, 1, 2, tzinfo=timezone.utc))
    assert b > a


def test_hot_ten_times_votes_equals_12_5_hours():
    t = datetime(2026, 1, 1, tzinfo=timezone.utc)
    assert abs((r.hot(100, 0, t) - r.hot(10, 0, t)) - 1.0) < 1e-6


def test_confidence_prefers_more_evidence():
    assert r.confidence(100, 10) > r.confidence(10, 1)
    assert r.confidence(0, 0) == 0


def test_controversy_balanced_beats_lopsided():
    assert r.controversy(100, 100) > r.controversy(190, 10)
    assert r.controversy(5, 0) == 0
