# Day 11: Agents and Code Review Checklist

## 1. Five-Point Review Checklist
1. Did it change only what I asked?
2. Do I understand each line?
3. Is any key or personal data inside?
4. Is a new package really needed?
5. Does it run and pass tests?

## 2. Line-by-Line Explanation of `agent_demo.py`
- `GOAL = 6`: Sets the target study hours for the week.
- `free_hours(day)`: **The tool** — looks up available hours for a given day in a dictionary (`timetable`).
- `plan = {}` and `remaining = GOAL`: Initializes the output schedule and tracks how many hours remain.
- `for day in ["Mon", ..., "Sat"]:`: Loops through the week one day at a time.
- `if remaining == 0: break`: Stops early if the goal is already satisfied.
- `free = free_hours(day)` and `use = min(free, remaining, 2)`: Calls the tool and caps daily study at 2 hours (and at `remaining`).
- `if use:`: Adds non-zero study blocks to `plan` and subtracts from `remaining`.
- `print("Check:", "goal met" if remaining == 0 else "goal NOT met")`: **The check** — verifies whether the plan achieved the goal.
- `if input("Save this plan? (yes/no) ").strip().lower() == "yes":`: **The human approval** — only writes `study_plan.txt` after the user explicitly types `yes`.

## 3. Three Claims Checked Against Code
1. **Claim:** Calling `free_hours` acts as the tool. **Verified:** `agent_demo.py` line 6–9 looks up the timetable dictionary and is invoked at line 17.
2. **Claim:** The check stops the loop at 6 hours total. **Verified:** With `Mon: 1, Wed: 2, Thu: 1, Sat: 2`, `remaining` becomes `0` on Saturday and `"goal met"` is printed.
3. **Claim:** Answering `no` writes no file. **Verified:** Only the `yes` branch opens `study_plan.txt`; any other answer prints `"Nothing saved. The person decides."`.
