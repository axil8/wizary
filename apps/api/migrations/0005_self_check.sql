-- Z5: the free self-check. Marking with no AI, for every subject and every user.
-- A worked step stores its result as numbers (format wizary.pipeline.rubric/1, packages/shared/src/stepkey.ts):
-- the student types the step's result on the maths keypad and code checks it (packages/shared/src/equiv.ts).
-- NULL check_json = a prose step, ticked by the student against the stored solution.
-- Short-answer subjects use the steps as key points (one tick per point); multiple choice uses choice_json.
-- ADD COLUMN only: no table is rebuilt.
ALTER TABLE solution_step ADD COLUMN check_json TEXT CHECK (check_json IS NULL OR json_valid(check_json));
-- What earns the step's marks, in words ("يُمنح على …"): shown when a ticked step is checked.
ALTER TABLE solution_step ADD COLUMN accept_md TEXT;
-- Multiple choice: {"options": [md, …], "correct": index}. NULL for every other question.
ALTER TABLE question ADD COLUMN choice_json TEXT CHECK (choice_json IS NULL OR json_valid(choice_json));
