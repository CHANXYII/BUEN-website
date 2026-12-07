-- BUEN judge scoring: PostgreSQL schema. Safe to run more than once (it only creates what is missing / refreshes views).
-- Run it in DBeaver (SQL editor -> Execute script) or with: node --env-file=.env.local scripts/import-scores.mjs

-- One row per judge per participant per workshop. Written by the judge app (app/store.js).
CREATE TABLE IF NOT EXISTS judge_scores (
  participant_id text        NOT NULL,                  -- BUEN01 ... (docs/participants/*.json)
  workshop_id    text        NOT NULL,                  -- w1 ... (judging.json)
  judge          text        NOT NULL,                  -- judge login name (JUDGES in .env.local)
  scores         jsonb       NOT NULL,                  -- {"topic_1": 4.5, "topic_2": 3, ...}
  total          numeric(6,2) NOT NULL,                 -- sum of scores, kept for the views below
  note           text,                                  -- the judge's optional comment
  updated_at     timestamptz NOT NULL DEFAULT now(),
  PRIMARY KEY (participant_id, workshop_id, judge)
);

-- Points per participant per workshop = average of the judges' totals.
-- Same rule as points() in app/lib.js: change both together if the competition rule changes.
CREATE OR REPLACE VIEW workshop_points AS
SELECT participant_id,
       workshop_id,
       round(avg(total), 2) AS points,
       count(*)::int        AS judges
FROM judge_scores
GROUP BY participant_id, workshop_id;

-- Leaderboard: total points over all workshops, highest first, with the points per workshop alongside.
CREATE OR REPLACE VIEW leaderboard AS
SELECT participant_id,
       sum(points)                              AS total,
       jsonb_object_agg(workshop_id, points)    AS points_by_workshop,
       rank() OVER (ORDER BY sum(points) DESC)  AS rank
FROM workshop_points
GROUP BY participant_id
ORDER BY total DESC, participant_id;
