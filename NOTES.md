# Notes: before redesigning

## The 3 questions a person asks at 10 am

1. **What is late right now?**
2. **What is blocked, and who owns it?**
3. **What is due today, and what is urgent?**

I also want people to find their own work quickly, so I'll add an owner filter.

## What I found in the data

"Today" in the data is 2026-11-20. I treat a job as late when it is
due before that date and not done.

- Late: 10 jobs
- Blocked: 4 jobs
- Due today: 5 jobs
- Urgent and not done: 5 jobs
- Done: 9 jobs

WRD-128 is both blocked and four days late, but it looks the same as
every other row.

## What is wrong with the current screen

- Every row has the same weight. Nine columns compete for attention.
- Late is shown only as a small red date, so you must read the Due
  column row by row to find it.
- Blocked, In progress and Client review share the same orange
  diamond, so blocked work is hard to spot.
- Jobs due today have no highlight at all.
- Done jobs (struck through) sit between live jobs.
- Rows are sorted by ID, which says nothing about what to do first.
- Client, Brand and Type repeat on every row and mostly duplicate
  the title.

## Plan

- Add a summary strip at the top with counts for Late, Blocked,
  Due today and Urgent. Each one filters the list when clicked.
- Group jobs by urgency: Late, Blocked, Due today, Next 7 days,
  Later, Done (collapsed).
- Show lateness as text ("4d late") and colour, not only a date.
- Merge Client, Brand and Type into one small line under the title.
- Hide done work behind a "Show done" toggle.
- Add filters for client, owner, priority, status and search.
- Support phone and laptop, light and dark themes, and three states:
  normal, empty and 5x data.