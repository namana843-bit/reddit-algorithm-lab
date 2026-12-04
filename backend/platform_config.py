"""Platform settings. Edit here to change what the simulator and features assume.

COEF values are ASSUMPTIONS taken from the public ranking descriptions (see README),
not measured Reddit numbers. Reddit does not publish its real weights.
"""
NAME = 'Reddit'
METRICS = ['upvotes', 'comments', 'awards', 'crossposts']
UNIT = 'views'
HOOK_MAX = 120          # target length of the first line (characters)
WORDS_CENTER, WORDS_WIDTH = (60, 80)   # words count where simulated engagement peaks
HASHTAG_MAX = 0
CTA_PATTERN = '\\b(eli5|help|advice|opinion|what|why)\\b'
BASE_RATE = 7.0         # simulated weighted engagement per 1k views for a plain post
COEF = {'hook': 0.3, 'question': 0.4, 'media': 0.25, 'link': -0.35, 'words': 0.3, 'hashtags': -0.45, 'caps': -0.4, 'cta': 0.2, 'lines': 0.1, 'media_q': 0.15}
SOURCES = ['https://github.com/reddit-archive/reddit/blob/master/r2/r2/lib/db/_sorts.pyx']
