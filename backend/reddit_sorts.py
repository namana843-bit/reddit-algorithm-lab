"""Reddit's old open-source ranking formulas, ported to Python.

Source: reddit-archive/reddit, r2/r2/lib/db/_sorts.pyx (archived 2017). This is history,
not today's feed, which also uses unpublished personalised ML.
"""
from datetime import datetime, timezone
from math import log10, sqrt

EPOCH = datetime(1970, 1, 1, tzinfo=timezone.utc)


def epoch_seconds(date):
    return (date - EPOCH).total_seconds()


def score(ups, downs):
    return ups - downs


def hot(ups, downs, date):
    s = score(ups, downs)
    order = log10(max(abs(s), 1))
    sign = 1 if s > 0 else -1 if s < 0 else 0
    seconds = epoch_seconds(date) - 1134028003
    return round(sign * order + seconds / 45000, 7)


def confidence(ups, downs):
    """Lower bound of the Wilson score interval (the 'Best' sort), z for 85% confidence."""
    n = ups + downs
    if n == 0:
        return 0
    z = 1.281551565545
    p = float(ups) / n
    return (p + z * z / (2 * n) - z * sqrt((p * (1 - p) + z * z / (4 * n)) / n)) / (1 + z * z / n)


def controversy(ups, downs):
    if downs <= 0 or ups <= 0:
        return 0
    magnitude = ups + downs
    balance = float(downs) / ups if ups > downs else float(ups) / downs
    return magnitude ** balance
