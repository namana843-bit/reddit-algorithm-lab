# Reddit Algorithm Lab

Compare post-title drafts, try Reddit's real open-source Hot, Best and Controversial formulas, log your posts, and train a tiny neural net on your own results.

Open `index.html` in a browser. No install, no server, nothing leaves your device (data is saved in your browser only). It never posts to Reddit.

## What is inside
1. **Draft score (0-100).** A rule-of-thumb checklist from the signals in the public sources below. It is a heuristic, not Reddit's real score.
2. **How ranking works.** A short summary of the official or public description.
3. **Editable weights** for the engagement numbers you log.
4. **Post log + tiny neural net.** Log your real posts. After 8 posts, a small 7-input neural network (one hidden layer, trained in your browser) learns which draft traits go with higher weighted engagement per 1k views for *your* account and estimates new drafts. With few posts it will be noisy.

## Honest limits
- This is the old open-source Reddit code, archived in 2017. Today's feeds also use personalised ML that Reddit has not published. Treat the formulas as history, not the live ranker.
- No virality guarantee. No live trend data.
- The neural net learns only from your own logged posts, not from Reddit data.

## Sources
- [reddit-archive/reddit: sorts (Hot, Confidence, Controversy)](https://github.com/reddit-archive/reddit/blob/master/r2/r2/lib/db/_sorts.pyx)
- [reddit-archive/reddit repository (archived Nov 2017)](https://github.com/reddit-archive/reddit)


## Python backend and trained model (added Dec 2026)

The browser app above is the explainer. This folder now also has a real Python backend with a trained model.

```
pip install -r requirements.txt
python -m backend.train          # retrains and writes models/model.json + reports/training_report.json
python -m backend.predict "Your draft here?" --media
python -m backend.server         # local API on 127.0.0.1:8000, POST /predict
python -m pytest -q              # tests
```

- `backend/features.py`: draft text to 11 numeric features (hook length, question, media, link, length fit, hashtags, caps, call to action, line breaks).
- `backend/model.py`: a small neural network (11 inputs, 16 and 8 tanh units, 1 output) written in plain numpy, trained with Adam, plus a linear baseline.
- `backend/simulate.py`: the training data generator.
- `models/model.json`: the trained model that ships with the repo. `reports/training_report.json`: its test scores.
- `backend/reddit_sorts.py`: Reddit's old open-source Hot, Best (Wilson) and Controversial formulas in Python, with tests.

### Where the training data comes from (read this)

**The training data is simulated.** Reddit does not publish per-post engagement data or its ranking weights, and this repo does not scrape Reddit. `backend/simulate.py` generates 4,000 made-up drafts and gives each an engagement rate using rules set in `backend/platform_config.py`. Those rules are assumptions drawn from the public descriptions listed under Sources.

What that means:
- The model learns those assumptions. A good test score means it learned the simulator, **not** that it predicts real Reddit reach.
- Use it to compare drafts against each other, not to forecast real numbers. No virality guarantee.
- To make it reflect your account, log your real posts in a CSV (`text,media,link,rate`) and run `python -m backend.train --log my_posts.csv`. With only a few dozen posts the result will still be noisy.
