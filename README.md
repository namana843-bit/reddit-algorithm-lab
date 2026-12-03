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
