# All work: what do I do first?

A redesign of the "All work" screen from a production studio's work tracker (50 jobs, 5 clients).

- **Live site:** [Live Demo](https://shivam-pro.github.io/Frontend-assignment/)
- **Notes written before I built it:** [NOTES.md](NOTES.md)

## The 3 questions

A person opening this screen at 10 am wants to know:

1. **What is late right now?**
2. **What is blocked, and who owns it?**
3. **What is due today, and what is urgent?**

I also want people to find their own work quickly, so there is an owner filter.

## How the page answers them

| Question | Where to look |
|---|---|
| What is late? | The red **Late** box (10) and the **Late** group at the top. Late rows have a red tint and say "3d late". |
| What is blocked, and who owns it? | The purple **Blocked** box (4). Blocked rows have a purple chip, and the owner initials are on the row (full name on hover). |
| What is due today, and what is urgent? | The **Due today** (5) and **Urgent** (5) boxes. Due today has its own group, and urgent jobs have a solid red chip. |

The four boxes are also filters. Click one to see only those jobs, and click it again to see everything.

## What I removed, grouped and moved

**Grouped**
- Jobs are grouped by urgency: Late, Blocked, Due today, Next 7 days, Later, Done. This replaces the list in ID order, which says nothing about what to do first.
- A job that is both late and blocked (WRD-128) stays in Late and keeps its purple Blocked chip, so it is never hidden in the Blocked group.

**Moved**
- Late work is at the top, with the most overdue first, then by priority.
- The due date now says "3d late", "Today" or "Tomorrow", with the real date under it, so nobody has to compare dates by eye.

**Merged**
- Client, Brand and Type were three columns that repeat on every row and mostly repeat the title. They are now one small grey line under the title. The job ID is a small grey tag at the end of that line.

**Hidden behind a click**
- Done jobs. They are finished, so they should not compete with live work. Tick "Show done" to see them in a collapsed Done group.

**Changed**
- Status is a coloured chip. Before, In progress, Client review and Blocked all used the same orange diamond.
- Priority only shows a chip for **Urgent** and **High**, the two that need attention. Normal and Low are not printed on the row, but the Priority filter still finds them.

No job and no field was deleted. Everything is on the row, behind the Done toggle, or in a filter.

## Filters

Search (title, client, brand, type or ID), client (also in the sidebar), owner, priority, status and "Show done". They all run on the data loaded from `data/work-items.json`, and "Clear filters" resets them. When no job matches, the page says so and offers to clear the filters.

## The three states

The **Data** dropdown switches between them.

- **Normal:** the 50 jobs from the file.
- **Empty:** a "No work yet" message.
- **Overloaded:** the 50 jobs copied 5 times (250 rows, ids like `WRD-101-2`). The summary boxes and groups keep it readable, and "Next 7 days" and "Later" start collapsed.

## Light and dark themes, laptop and phone

- The theme button switches themes. The first visit follows the computer's setting, and the choice is remembered.
- On a laptop the filter bar stays at the top while scrolling.
- On a phone the rows become stacked cards, the summary boxes sit two per row, and the sidebar menu is hidden to give the list the full width.

## Data

- I use `data/work-items.json` as it is, and treat its `today` (2026-11-20) as the current date. A job is **late** when it is due before `today` and not done.
- Owner names for the hover come from `data/people-and-clients.json`.
- **I added no fields.** The group, the days late and the counts are calculated in the browser.

## How I used AI

I used Claude (an AI assistant) to help me think through the 3 questions, plan the layout, and write a first version of the HTML, CSS and JavaScript, including the dark theme colours. I then read through the code, tested all three states on my laptop and phone, and fixed problems. Things I did myself: I fixed a bug where the due column showed "undefined" because the date was split into year, month and day incorrectly; I added a menu toggle so the navigation, which is hidden on phones, opens when "Workspace" is tapped and added light and dark mode;

## Run it

```bash
npx serve .
# or: python -m http.server 8000
```

Open the address it prints. Opening `index.html` directly will not load the data, because browsers block `fetch` from `file://`.

## What I would do next

The data does not say why a job is blocked. With more time I would add a `blockedReason` field so the Blocked group could show what is holding each job up.