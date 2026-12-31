# Company Story Briefing

## You

A company’s story
Thank you for applying to FileSure. This is your take-home project: one task, about 3 hours.

FileSure (filesure.in) holds the official records of every Indian company and LLP: master data, directors, financials, filings and the original MCA documents. A small team builds it with the best AI tools available.

Use AI. We expect it. Claude, ChatGPT, Cursor, Copilot, anything you like. We are not testing whether you can work without AI. We are testing how well you work with it: how you prompt it, how you check it, and what you make with it.

There is one task. It takes about 3 hours. Send everything from the Send your work tab by Thursday, 31 December at 11:59 pm India time.

The task: tell a company’s story
Companies file forms every year, and the raw list is hard to read. Build a page that turns one made-up company’s filings into a story a business owner understands in a minute. It should:

Show what happened to the company, year by year
Show how revenue and profit changed
Find the problems hidden in the data, and tell the reader how you handled them
Make it work as well on a phone as on a laptop
Download the filings (JSON)

Then put the page online on any free host (GitHub Pages, Vercel, Netlify, …).

How we assess the project. AI steering 35 points, system architecture 20, functionality 20, presentation 15 and design 10. We use automated checks and AI to assess submissions and rank qualified projects for interview slots. Design it as if it were going live on filesure.in tomorrow, for CAs, lawyers and business owners. We will judge:

How clear and pleasant it is to use, the first time, with no instructions
Layout, typography, spacing and colour
How it looks and works on a phone as well as on a laptop
What it shows when the input is empty, wrong, or very long
What to send
Live link to the page. It must open for anyone, without signing in.
Code repository. A public GitHub link, with all your code pushed.
Your full AI chats. Every conversation you had with AI for this task, unedited. We read them to see how you prompt. For Claude.ai or ChatGPT, share links to the chats, and also save each chat as a Markdown file (.md) in a folder named ai-chats in your repository. Use a chat-export browser extension: it saves the whole chat as Markdown in one click. We need Markdown, not PDF or screenshots. Open the file and check it shows your own messages in full. Don’t ask the AI to write out the chat for you: that is a rewrite, not the chat. We can’t always open share links, and a chat we can’t read counts as not sent. For Claude Code, Cursor or another editor, export the chat history into that same folder.
A video where you show us your project, as you would in a live interview. About 5 minutes, 10 at most. How to make it is just below.
Without the AI chats and the video, the project is not reviewed.

The video: show us your project, as you would in a live interview
Imagine we are sitting across from you and we say, “Show us what you built.” Share your screen, turn your camera on, and talk us through it. About 5 minutes is enough, 10 at most.

We’d like to hear the story of your project:

What you built. Open the page and use it, the way a customer would.
How the parts connect. Trace one example from input to result. What could go wrong and how would you check it? You can use AI throughout. You don’t need to write or explain individual lines of code.
The decisions you made. What did you choose, and why? What did you decide against?
How you steered the AI. What did you ask for, and where did you have to change its direction?
What the AI got wrong. Show us a real example.
How you fixed it. How did you notice, and what did you do?
Talk to us, don’t read to us. In an interview you wouldn’t read your answers from a page, so please don’t do it here, and don’t ask AI to write a script. A few points on paper are fine. So are pauses, small mistakes and simple English. You built this, so nobody can explain it better than you.

If you read from a script, we can’t take your project forward, because we can’t tell what you understand.

The next round: live, with your AI tools
If we shortlist you, we meet for 30 minutes on a video call. You share your screen, and we ask you to change something in your own page, live, using whatever AI tools you like, while you talk us through it.

What we look at
Does it work? We know every problem we put in the data. We’ll check which ones you found.
Is it well designed? Would a first-time visitor understand it and enjoy it?
How do you prompt? Clear asks, good context, steering the AI when it goes wrong, not just accepting its first answer.
Do you understand what you built? Can you explain it simply?

tell me about this Daaa !!

## ChatGPT

DAAAAA! 😂🔥 First of all, congratulations on getting to the take-home assignment stage!

Now, listen carefully. This is actually a very interesting assignment, and I want you to understand something:

**FileSure is not asking you to build another dashboard. They're asking you to turn messy corporate data into a meaningful business story using AI-assisted development.**

This assignment is testing three things simultaneously:

1. Can you build a functional product?
2. Can you use AI like an actual engineer rather than blindly accepting generated code?
3. Can you think like a product engineer who understands the end user?

And honestly, this is a good opportunity to demonstrate your React, Python, backend and AI-agent engineering experience.

Let's break it down.

# 1. What exactly is FileSure asking you to build?

Imagine an Indian company called **ABC Technologies Private Limited**.

It has been operating for several years.

Every year, it submits different documents and forms to the Ministry of Corporate Affairs (MCA).

Those filings might contain:

- Company registration information.
- Director appointments and resignations.
- Annual financial statements.
- Revenue and profit figures.
- Shareholding changes.
- Annual returns.
- Other important corporate events.

The problem?

A business owner doesn't want to open 15 different documents and manually figure out what happened.

They want to understand the company's history in 60 seconds.

That's your job.

<box gap={2}>
  <box border radius="lg" padding={3} gap={2}>
    <text color="secondary" weight="medium" size="xs">BEFORE YOUR PRODUCT</text>
    <title size="xl">Raw corporate filings</title>
    <row align="center" gap={2}>
      <icon name="file-json" color="secondary" size="xl"/>
      <text color="secondary" size="sm">Annual filing – 2022</text>
    </row>
    <row align="center" gap={2}>
      <icon name="file-pdf" color="secondary" size="xl"/>
      <text color="secondary" size="sm">Financial statement – 2023</text>
    </row>
    <row align="center" gap={2}>
      <icon name="file-json" color="secondary" size="xl"/>
      <text color="secondary" size="sm">Director changes – 2024</text>
    </row>
    <row align="center" gap={2}>
      <icon name="file-pdf" color="secondary" size="xl"/>
      <text color="secondary" size="sm">Annual filing – 2025</text>
    </row>
    <divider color="subtle"/>
    <text color="secondary" size="sm">Difficult to understand, scattered information, no clear narrative.</text>
  </box>
  <box align="center">
    <icon name="arrow-down" size="2xl" color="success"/>
    <badge color="success">YOUR PRODUCT</badge>
  </box>
  <box border={{size:1,color:"#16A36A"}} radius="lg" padding={3} gap={2}>
    <text color="success" weight="medium" size="xs">AFTER YOUR PRODUCT</text>
    <title size="xl">Company Story</title>
    <title size="2xl" color="success">ABC Technologies</title>
    <grid columns={2} gap={2}>
      <grid-item background="surface-secondary" radius="md" padding={2}>
        <text color="secondary" size="xs">Revenue</text>
        <title size="xl">₹12.5 Cr</title>
      </grid-item>
      <grid-item background="surface-secondary" radius="md" padding={2}>
        <text color="secondary" size="xs">Net profit</text>
        <title size="xl">₹1.8 Cr</title>
      </grid-item>
    </grid>
    **The story**
    - 2022: Company established.
    - 2023: Revenue increased.
    - 2024: New director appointed.
    - 2025: Revenue declined, but profitability improved.
    <badge color="warning">Attention required</badge>
    Financial figures need reconciliation with the original filings.
  </box>
</box>

That's the core concept.

# 2. The five features you must build

| Feature | What it means |
|---|---|
| Company timeline | Explain important events year by year |
| Financial dashboard | Show revenue and profit trends |
| Data intelligence | Detect inconsistencies and missing information |
| Responsive design | Work beautifully on mobile and desktop |
| JSON download | Allow users to download the underlying filings |

The third feature is particularly important.

**Finding problems in the data is not enough. You must explain how you handled them.**

# 3. The hidden challenge: data quality

This is where you can separate yourself from other candidates.

Suppose the fictional company has the following financial records:

| Financial year | Revenue | Net profit |
|---|---:|---:|
| FY2022 | ₹5 Cr | ₹40 L |
| FY2023 | ₹8 Cr | ₹75 L |
| FY2024 | ₹12 Cr | ₹1.2 Cr |
| FY2025 | ₹10 Cr | ₹1.5 Cr |
| FY2026 | ₹15 Cr | Missing |

A basic dashboard will simply draw two graphs.

A good product engineer will ask:

- Why did revenue decline in FY2025?
- Why did profit increase despite declining revenue?
- Is FY2026 profit genuinely missing?
- Are these standalone or consolidated financial statements?
- Are the numbers coming from the same reporting basis?
- Is there a duplicate filing or a revised filing?

Your product should detect and explain these situations.

### Problems you should deliberately handle

| Data problem | Your handling |
|---|---|
| Missing financial year | Show a gap, don't invent a value |
| Duplicate filing | Identify duplicates and apply a documented selection rule |
| Conflicting financial values | Flag the conflict and show the source |
| Missing revenue | Display unavailable, not ₹0 |
| Negative profit | Display as a loss |
| Different units | Normalize to a common unit |
| Very long filing history | Provide sensible scrolling, filtering and grouping |
| Invalid JSON | Show a useful error state |

**Important:** Don't silently fix data. Explain what was changed, what was excluded and why.

For example:

> FY2024 contains two financial filings. The later filing was treated as the revised version for the primary view. The original remains available in the source records.

That's the kind of transparency a CA or lawyer will appreciate.

# 4. What should the actual product look like?

I would build something called:

<box border radius="xl" gap={3} padding={3}>
  <row align="center" justify="between">
    <row align="center" gap={2}>
      <box background="#183B32" radius="md" size="36px" align="center" justify="center">
        <icon name="landmark" color="#FFFFFF" size="lg"/>
      </box>
      **FileSure**
    </row>
    <badge color="success">DEMO COMPANY</badge>
  </row>
  <divider color="subtle"/>
  <text color="secondary" size="xs" weight="medium">COMPANY INTELLIGENCE / COMPANY STORY</text>
  <title size="2xl">ABC Technologies Private Limited</title>
  <text color="secondary" size="xs">CIN: U72900TN2021PTC123456 · Incorporated 2021</text>
  <row wrap="wrap" gap={2}>
    <badge color="success">Active</badge>
    <badge>Private Limited</badge>
    <badge>5 financial years</badge>
  </row>
  <grid columns={2} gap={2}>
    <grid-item background="surface-secondary" padding={3} radius="lg">
      <text color="secondary" size="xs">Latest revenue</text>
      <title size="2xl" color="success">₹15 Cr</title>
      <text color="success" size="xs">↑ 50% YoY</text>
    </grid-item>
    <grid-item background="surface-secondary" padding={3} radius="lg">
      <text color="secondary" size="xs">Latest net profit</text>
      <title size="2xl">₹1.5 Cr</title>
      <text color="success" size="xs">↑ 25% YoY</text>
    </grid-item>
  </grid>
  **Financial performance**
  <Chart content={{"chartType":"bar","meta":{"description":"Illustrative fictional financial data, ₹ crore."},"xKey":"year","series":[{"dataKey":"revenue","label":"Revenue"},{"dataKey":"profit","label":"Net profit"}],"data":[{"year":"FY22","revenue":5,"profit":0.4},{"year":"FY23","revenue":8,"profit":0.75},{"year":"FY24","revenue":12,"profit":1.2},{"year":"FY25","revenue":10,"profit":1.5},{"year":"FY26","revenue":15,"profit":1.5}]}}/>
  **Company timeline**
  <list connector="solid" marker="number" gap={2}>
    <list-item>
      **2021 — Incorporation**
      <text color="secondary" size="xs">Company established in Tamil Nadu.</text>
    </list-item>
    <list-item>
      **2022 — Early operations**
      <text color="secondary" size="xs">First financial year recorded.</text>
    </list-item>
    <list-item>
      **2023 — Growth**
      <text color="secondary" size="xs">Revenue increased substantially.</text>
    </list-item>
    <list-item>
      **2024 — Expansion**
      <text color="secondary" size="xs">New director appointed.</text>
    </list-item>
    <list-item>
      **2025 — Profitability improvement**
      <text color="secondary" size="xs">Revenue declined, but profit increased.</text>
    </list-item>
  </list>
  <box background="surface-secondary" padding={3} radius="lg" gap={1}>
    <row align="center" gap={2}>
      <icon name="alert-triangle" color="warning"/>
      **Data quality observations**
    </row>
    - FY2026 profit is not available in this illustrative dataset.
    - FY2025 revenue declined by 16.7%.
    - FY2025 net profit increased despite lower revenue.
  </box>
  <row align="center" justify="between">
    **Original filings**
    <badge>JSON available</badge>
  </row>
  <button block color="success" onClick={() => {}}> <icon name="download" size="sm"/> Download filings JSON (illustrative preview) </button>
  <caption color="secondary">Conceptual product preview, not a live FileSure report. All company data above is fictional.</caption>
</box>

This is the experience I would aim for, not necessarily the exact final layout.

### Recommended page structure

1. Company identity and status.
2. Executive summary — one-minute understanding.
3. Revenue and profit visualizations.
4. Year-by-year company timeline.
5. Risks, anomalies and data-quality explanations.
6. Original filing records and JSON download.

One important design decision: put the story before the raw filing list. The customer came to understand the company, not to read another spreadsheet.

# 5. Recommended technical architecture

Given the three-hour time limit, don't overengineer this.

I'd choose a frontend-first architecture with a clear data-processing layer.

<box border radius="lg" padding={3} gap={2}>
  <title size="lg">System architecture</title>
  <box background="surface-secondary" radius="md" padding={3} align="center">
    **Fictional MCA filing dataset**

    <text color="secondary" size="xs">JSON input / predefined sample dataset</text>
  </box>
  <box align="center">
    <icon name="arrow-down" color="secondary" size="lg"/>
  </box>
  <box border radius="md" padding={3} align="center">
    **Data ingestion and validation**

    <text color="secondary" size="xs">Schema validation · Required fields · Type checks</text>
  </box>
  <box align="center">
    <icon name="arrow-down" color="secondary" size="lg"/>
  </box>
  <box border radius="md" padding={3} align="center">
    **Normalization and anomaly detection**

    <text color="secondary" size="xs">Deduplication · Unit conversion · Missing values · Conflicts</text>
  </box>
  <box align="center">
    <icon name="arrow-down" color="secondary" size="lg"/>
  </box>
  <box border radius="md" padding={3} align="center">
    **Company story engine**

    <text color="secondary" size="xs">Timeline · Financial calculations · Risk explanations</text>
  </box>
  <box align="center">
    <icon name="arrow-down" color="secondary" size="lg"/>
  </box>
  <box background="surface" border={{size:1,color:"#16A36A"}} radius="md" padding={3} align="center">
    **Responsive FileSure interface**

    <text color="secondary" size="xs">Charts · Timeline · Alerts · JSON export</text>
  </box>
</box>

### My recommended stack

| Layer | Technology |
|---|---|
| Frontend | React + TypeScript |
| Styling | Tailwind CSS |
| Charts | Recharts |
| Icons | Lucide |
| Validation | Zod |
| Data processing | TypeScript utility modules |
| Testing | Vitest |
| Deployment | Vercel |
| Repository | GitHub |

Why not build a complicated FastAPI backend?

Because the brief gives you a made-up company and a three-hour window. A backend, database, authentication and external MCA integration would consume time without adding much assessment value.

You can process the supplied fictional JSON entirely in the browser. Keep your processing logic modular so a backend can be introduced later.

And don't make AI generate the actual financial calculations. Write deterministic calculation and validation logic, then use AI to help explain the findings. This is particularly important for financial trust.

# 6. The biggest scoring opportunity: AI steering (35 points)

Look at the assessment weights:

<box border radius="lg" padding={3} gap={3}>
  {#each [{name:"AI steering",score:35,color:"#16A36A"},{name:"System architecture",score:20,color:"#3985D6"},{name:"Functionality",score:20,color:"#8B72CF"},{name:"Presentation",score:15,color:"#D69A42"},{name:"Design",score:10,color:"#89939F"}] as item}
    <box gap={1}>
      <row justify="between">
        **{item.name}**
        <title size="lg" tabularNums>{item.score}/100</title>
      </row>
      <box background="surface-tertiary" height="9px" radius="full" clip>
        <box height="9px" width={`${item.score}%`} background={item.color} radius="full"/>
      </box>
    </box>
  {/each}
</box>

Notice something?

AI steering alone is worth 35 points.

They explicitly want to see how you work with AI.

This means you shouldn't simply give Cursor or Claude one enormous prompt:

> Build me a company dashboard.

That's weak AI steering.

Instead, work in stages.

| Stage | What you ask AI to do |
|---|---|
| 1. Product understanding | Analyse the requirements and identify user needs |
| 2. Data modelling | Design the fictional MCA filing schema |
| 3. Data quality | Identify edge cases and define deterministic handling rules |
| 4. Architecture | Propose the frontend modules and data flow |
| 5. Implementation | Build the product incrementally |
| 6. Testing | Generate edge cases and test expected outcomes |
| 7. Design review | Critique the interface as a CA, lawyer and business owner |
| 8. Final audit | Review responsiveness, errors, accessibility and deployment |

**The secret:** Save your actual AI conversations as you work. Don't manufacture conversations afterwards.

They want evidence of:
- Your initial prompts.
- Your follow-up instructions.
- Where you disagreed with AI.
- Where AI produced incorrect results.
- How you verified and corrected those results.

For example, ask AI to calculate revenue growth, then independently verify the result.

If it produces an incorrect growth percentage, correct it and keep that interaction in the exported chat.

That's evidence of engineering judgment.

# 7. How I'd approach the three-hour challenge

You have a hard deadline: **Thursday, 31 December 2026, 11:59 PM IST.**

I would target finishing by December 30, leaving December 31 for deployment and submission.

<box border radius="lg" padding={3} gap={3}>
  <title size="lg">3-hour execution plan</title>
  <list connector="solid" marker="number" gap={3}>
    <list-item>
      **0–20 minutes: Understand and plan**

      - Analyse requirements.
      - Define data schema.
      - Decide anomaly-handling rules.
      - Create architecture.
      <badge color="success">20 min</badge>
    </list-item>
    <list-item>
      **20–50 minutes: Build data engine**

      - JSON ingestion.
      - Validation.
      - Financial calculations.
      - Duplicate and missing-data detection.
      <badge color="success">30 min</badge>
    </list-item>
    <list-item>
      **50–110 minutes: Build interface**

      - Company overview.
      - Financial charts.
      - Timeline.
      - Anomaly reports.
      - JSON download.
      <badge color="success">60 min</badge>
    </list-item>
    <list-item>
      **110–140 minutes: Polish and test**

      - Mobile responsiveness.
      - Empty and invalid states.
      - Long dataset handling.
      - Verify calculations.
      <badge color="success">30 min</badge>
    </list-item>
    <list-item>
      **140–165 minutes: Deploy**

      - Push to GitHub.
      - Deploy to Vercel.
      - Test public access.
      <badge color="success">25 min</badge>
    </list-item>
    <list-item>
      **165–180 minutes: Submission preparation**

      - Verify AI chat exports.
      - Record video.
      - Check all deliverables.
      <badge color="success">15 min</badge>
    </list-item>
  </list>
  <caption color="secondary">The three-hour estimate is for the core build. Keep additional time available for deployment and recording issues.</caption>
</box>

# 8. What you must submit

This is where I don't want you to make a silly mistake. They explicitly say projects without AI chats and the video won't be reviewed.

<box border radius="lg" padding={3} gap={2}>
  **Submission checklist**
  - [ ] Live public deployment URL.
  - [ ] Public GitHub repository.
  - [ ] Complete source code.
  - [ ] `ai-chats/` directory.
  - [ ] Unedited Markdown exports of every AI conversation.
  - [ ] Share links to your AI conversations.
  - [ ] Five-minute demonstration video.
  - [ ] Video shows your screen and camera.
  - [ ] Final submission through FileSure's Send your work tab.
</box>

Suggested repository structure:

```text
filesure-company-story/
│
├── ai-chats/
│   ├── chatgpt-product-planning.md
│   ├── chatgpt-data-analysis.md
│   ├── cursor-implementation.md
│   └── chatgpt-testing.md
│
├── public/
│   └── company-filings.json
│
├── src/
│   ├── components/
│   ├── pages/
│   ├── data/
│   ├── utils/
│   ├── validators/
│   └── tests/
│
├── README.md
├── package.json
└── ...
```

Those filenames are examples. Export the real conversations, not reconstructed versions. Also verify that your own messages appear in full.

# 9. One important thing I discovered about FileSure

I checked their actual website.

FileSure already focuses on converting MCA corporate records into useful business intelligence. Their product highlights financial extraction, historical filings, director information and automated risk flags.

Their <Link ref="turn743479search0" title="Company Filings product page"/> describes the workflow, and their <Link ref="turn743479search5" title="main website"/> demonstrates company-level financial and filing information. <Cite refs={["turn743479search0","turn743479search5"]}/>

This gives us an important product-design insight:

**Your assignment is essentially a focused demonstration of the value proposition behind their existing business.**

You should understand their visual language and product philosophy rather than building something that looks like an unrelated college project.

I'd aim for:
- Professional financial-product aesthetics.
- Clear typography.
- Restrained colours.
- Excellent data hierarchy.
- Source transparency.
- Minimal unnecessary animations.
- Trustworthy financial visualizations.

Think premium financial intelligence software, not a flashy AI chatbot.

# 10. My recommendation for your approach

I would position this project as:

<box border radius="xl" padding={3} gap={2}>
  <badge color="success">PRODUCT DIRECTION</badge>
  <title size="2xl">FileSure — Company Story</title>
  <title size="lg" color="secondary" weight="medium">From corporate filings to business intelligence.</title>
  A responsive, AI-assisted corporate intelligence experience that transforms fragmented company filings into a chronological business narrative, financial performance overview and transparent data-quality report.

  **Core differentiator**

  Every important insight is traceable to the underlying filing, with missing, conflicting and suspicious information explicitly disclosed.
</box>

Three things I would prioritise above everything else:

1. **Accuracy over artificial intelligence.** Financial calculations must be deterministic and verifiable.
2. **Explainability over flashy AI summaries.** Every finding should have a reason and evidence.
3. **User experience over feature count.** A first-time visitor should understand the company's story without instructions.

One more correction to the illustrative dashboard above: the FY2026 profit was originally marked missing. Your real implementation must leave that point unavailable, not plot an invented value.

---

## Let's connect this to your existing engineering experience

You already have experience with React, FastAPI, structured JSON, LLM workflows, validation and testing. Those are useful building blocks here.

I would not make this a complicated multi-agent project. That would be unnecessary engineering for a three-hour assignment.

Instead, demonstrate that you can use AI as an engineering partner while retaining control over architecture, correctness and product decisions.

**My verdict:** This is not just a frontend assignment. It's a small product-engineering assessment disguised as a dashboard challenge.

And I want you to approach it like a founder building a real product, not a student completing an assignment. 😎

**Next step:** Let's build the execution blueprint first — exact dataset, edge cases, screen-by-screen UI, architecture, AI prompting workflow and testing strategy — before writing any code.

## You

## i have example json format "{

\
&#x20;"note": "This company and every figure are made up.",\
&#x20;"company": "Tarangini Packaging Private Limited",\
&#x20;"filings": [\
&#x20; {\
&#x20;  "id": "S1001",\
&#x20;  "form": "Incorporation",\
&#x20;  "filed": "2016-07-11",\
&#x20;  "financial_year": null,\
&#x20;  "directors": [\
&#x20;   "Meera Joshi",\
&#x20;   "Arvind Rao"\
&#x20;  ],\
&#x20;  "capital_inr": 100000\
&#x20; },\
&#x20; {\
&#x20;  "id": "S1014",\
&#x20;  "form": "Accounts",\
&#x20;  "filed": "2017-10-28",\
&#x20;  "financial_year": "2016-17",\
&#x20;  "unit": "rupees",\
&#x20;  "revenue": 1840000,\
&#x20;  "profit": -310000\
&#x20; },\
&#x20; {\
&#x20;  "id": "S1015",\
&#x20;  "form": "Annual return",\
&#x20;  "filed": "2017-11-26",\
&#x20;  "financial_year": "2016-17",\
&#x20;  "shareholders": 2\
&#x20; },\
&#x20; {\
&#x20;  "id": "S1042",\
&#x20;  "form": "Accounts",\
&#x20;  "filed": "2018-10-30",\
&#x20;  "financial_year": "2017-18",\
&#x20;  "unit": "lakhs",\
&#x20;  "revenue": 96.4,\
&#x20;  "profit": 4.1\
&#x20; },\
&#x20; {\
&#x20;  "id": "S1043",\
&#x20;  "form": "Annual return",\
&#x20;  "filed": "2018-11-29",\
&#x20;  "financial_year": "2017-18",\
&#x20;  "shareholders": 2\
&#x20; },\
&#x20; {\
&#x20;  "id": "S1077",\
&#x20;  "form": "Share allotment",\
&#x20;  "filed": "2019-02-15",\
&#x20;  "financial_year": null,\
&#x20;  "shares": 15000,\
&#x20;  "raised_inr": 4500000\
&#x20; },\
&#x20; {\
&#x20;  "id": "S1081",\
&#x20;  "form": "Accounts",\
&#x20;  "filed": "29/10/2019",\
&#x20;  "financial_year": "2018-19",\
&#x20;  "unit": "lakhs",\
&#x20;  "revenue": 214.7,\
&#x20;  "profit": 18.2\
&#x20; },\
&#x20; {\
&#x20;  "id": "S1081",\
&#x20;  "form": "Accounts",\
&#x20;  "filed": "2019-10-29",\
&#x20;  "financial_year": "2018-19",\
&#x20;  "unit": "lakhs",\
&#x20;  "revenue": 214.7,\
&#x20;  "profit": 18.2\
&#x20; },\
&#x20; {\
&#x20;  "id": "S1102",\
&#x20;  "form": "Loan registered",\
&#x20;  "filed": "2020-01-20",\
&#x20;  "financial_year": null,\
&#x20;  "lender": "Sample Bank",\
&#x20;  "amount_inr": 12000000\
&#x20; },\
&#x20; {\
&#x20;  "id": "S1129",\
&#x20;  "form": "Accounts",\
&#x20;  "filed": "2021-01-12",\
&#x20;  "financial_year": "2019-20",\
&#x20;  "unit": "lakhs",\
&#x20;  "revenue": 198.3,\
&#x20;  "profit": -22.6\
&#x20; },\
&#x20; {\
&#x20;  "id": "S1130",\
&#x20;  "form": "Director left",\
&#x20;  "filed": "2020-12-02",\
&#x20;  "financial_year": null,\
&#x20;  "name": "Arvind Rao"\
&#x20; },\
&#x20; {\
&#x20;  "id": "S1131",\
&#x20;  "form": "Director joined",\
&#x20;  "filed": "2020-12-02",\
&#x20;  "financial_year": null,\
&#x20;  "name": "Farah Khan"\
&#x20; },\
&#x20; {\
&#x20;  "id": "S1166",\
&#x20;  "form": "Accounts",\
&#x20;  "filed": "2022-10-27",\
&#x20;  "financial_year": "2021-22",\
&#x20;  "unit": "lakhs",\
&#x20;  "revenue": 402.9,\
&#x20;  "profit": 31.5\
&#x20; },\
&#x20; {\
&#x20;  "id": "S1171",\
&#x20;  "form": "Accounts",\
&#x20;  "filed": "2022-12-15",\
&#x20;  "financial_year": "2021-22",\
&#x20;  "unit": "lakhs",\
&#x20;  "revenue": 412.9,\
&#x20;  "profit": 29.8,\
&#x20;  "note": "Revised"\
&#x20; },\
&#x20; {\
&#x20;  "id": "S1190",\
&#x20;  "form": "Loan repaid",\
&#x20;  "filed": "2019-06-30",\
&#x20;  "financial_year": null,\
&#x20;  "lender": "Sample Bank",\
&#x20;  "amount_inr": 12000000\
&#x20; },\
&#x20; {\
&#x20;  "id": "S1204",\
&#x20;  "form": "Accounts",\
&#x20;  "filed": "2023-10-29",\
&#x20;  "financial_year": "2022-23",\
&#x20;  "unit": "crores",\
&#x20;  "revenue": 6.38,\
&#x20;  "profit": 0.54\
&#x20; },\
&#x20; {\
&#x20;  "id": "S1205",\
&#x20;  "form": "Annual return",\
&#x20;  "filed": "2023-11-28",\
&#x20;  "financial_year": "2022-23",\
&#x20;  "shareholders": 5\
&#x20; },\
&#x20; {\
&#x20;  "id": "S1239",\
&#x20;  "form": "Accounts",\
&#x20;  "filed": "2024-10-30",\
&#x20;  "financial_year": "2023-24",\
&#x20;  "unit": "lakhs",\
&#x20;  "revenue": 8.91,\
&#x20;  "profit": 0.77\
&#x20; },\
&#x20; {\
&#x20;  "id": "S1266",\
&#x20;  "form": "Accounts",\
&#x20;  "filed": "2025-10-30",\
&#x20;  "financial_year": "2024-25",\
&#x20;  "unit": "lakhs",\
&#x20;  "revenue": 1124.6,\
&#x20;  "profit": 102.3\
&#x20; }\
&#x20;]\
}\
"

The task: tell a company’s story

Companies file forms every year, and the raw list is hard to read. Build a page that turns one made-up company’s filings into a story a business owner understands in a minute. It should:

- Show what happened to the company, year by year
- Show how revenue and profit changed
- Find the problems hidden in the data, and tell the reader how you handled them
- Make it work as well on a phone as on a laptop

and do me this&#x20;

**Understand and plan**

- Analyse requirements.
- Define data schema.
- Decide anomaly-handling rules.
- Create architecture.

## ChatGPT

DAAAAA! 🔥 Now we have the actual dataset. This changes things significantly.

This is where we stop discussing a generic dashboard and start engineering the actual FileSure assignment.

I've analysed the Tarangini Packaging dataset. It is deliberately designed with several hidden data-quality problems. Some are obvious, some are subtle, and a few could lead to seriously misleading financial conclusions if we process the data carelessly.

My recommendation is to build this as a **Corporate Filing Intelligence & Company Story Engine**.

We'll complete the four planning deliverables before writing code:

1. Requirements analysis.
2. Data schema.
3. Anomaly detection and handling rules.
4. System architecture.

I'll treat the supplied JSON as the source of truth. We should never silently invent missing figures or correct suspicious values based on assumptions.

# 1. Requirements analysis

## 1.1 Understand the customer

Our target users are:

- Business owners evaluating their own company.
- Chartered Accountants reviewing company records.
- Lawyers conducting corporate due diligence.
- Investors examining historical company performance.

These users don't want to understand JSON structures.

They want answers to five questions:

| User question | What our product should show |
|---|---|
| What happened to this company? | Chronological company timeline |
| Is the company growing? | Revenue trends |
| Is the company profitable? | Profit, loss and margin trends |
| Are there any warning signs? | Data-quality alerts and business observations |
| Can I verify the information? | Filing references and original JSON download |

## 1.2 Functional requirements

<box border radius="lg" padding={3} gap={3}>
  **P0 — Must work**
  <badge color="success">Essential</badge>
  - Display company identity.
  - Generate a year-by-year timeline.
  - Normalize financial figures.
  - Display revenue and profit charts.
  - Identify duplicate and conflicting filings.
  - Explain missing and suspicious information.
  - Download original JSON.
  - Support desktop and mobile layouts.
  <divider color="subtle"/>
  **P1 — Important**
  <badge color="info">Quality</badge>
  - Display financial growth percentages.
  - Show source filing IDs for insights.
  - Distinguish reported facts from inferred observations.
  - Show filing details on demand.
  - Provide clear empty, error and loading states.
  <divider color="subtle"/>
  **P2 — Optional**
  <badge>Enhancements</badge>
  - Filter timeline by filing category.
  - Search filings.
  - Export a summarized report.
  - Compare financial years.
</box>

## 1.3 Non-functional requirements

These are important because FileSure explicitly mentions professional users.

| Requirement | Expected behaviour |
|---|---|
| Accuracy | Financial values must be correctly normalized |
| Transparency | Every finding should reference source filings |
| Responsiveness | Usable at 360px mobile width and larger |
| Performance | Handle long filing histories efficiently |
| Reliability | Invalid data must not crash the application |
| Accessibility | Readable typography, contrast and keyboard navigation |
| Privacy | No unnecessary external transmission of company data |

## 1.4 The one-minute user journey

This is the experience we should design around:

<box border radius="lg" padding={3} gap={2}>
  <title size="lg">Tarangini Packaging Private Limited</title>
  <text color="secondary" size="xs">Illustrative fictional company · Incorporated July 2016</text>
  **First 10 seconds**

  Understand the company's identity and historical status.

  <divider color="subtle"/>
  **10–25 seconds**

  Understand revenue and profitability trends.

  <divider color="subtle"/>
  **25–40 seconds**

  See major events: incorporation, capital increase, director changes, borrowing and shareholder changes.

  <divider color="subtle"/>
  **40–55 seconds**

  Understand data-quality problems, missing records and conflicting filings.

  <divider color="subtle"/>
  **55–60 seconds**

  Access the original filing data to verify the story.
</box>

The page should answer the most important question immediately:

**What is the financial and corporate history of this company, and what should I be careful about when interpreting it?**

---

# 2. Data analysis and schema definition

First, let's understand the structure we actually received.

## 2.1 Source data structure

Your JSON has two top-level properties:

- `note`: disclaimer about fictional data.
- `company`: company name.
- `filings`: an array containing individual corporate filing records.

The filings array is heterogeneous. That means different forms have different fields.

For example:

| Filing type | Relevant fields |
|---|---|
| Incorporation | directors, capital_inr |
| Accounts | financial_year, unit, revenue, profit |
| Annual return | shareholders |
| Share allotment | shares, raised_inr |
| Loan registered | lender, amount_inr |
| Loan repaid | lender, amount_inr |
| Director joined | name |
| Director left | name |

This means we should NOT build one rigid data structure that assumes every filing has revenue, profit, director names and shareholders.

We need a common filing structure with type-specific fields.

## 2.2 Proposed TypeScript data model

I recommend using a discriminated union with Zod validation.

The following is our conceptual schema.



```typescript
type FinancialYear = string | null;

type FilingType =
  | "Incorporation"
  | "Accounts"
  | "Annual return"
  | "Share allotment"
  | "Loan registered"
  | "Loan repaid"
  | "Director joined"
  | "Director left";

interface CompanyData {
  note: string;
  company: string;
  filings: Filing[];
}

interface BaseFiling {
  id: string;
  form: FilingType;
  filed: string;
  financial_year: FinancialYear;
}

interface AccountsFiling extends BaseFiling {
  form: "Accounts";
  unit: "rupees" | "lakhs" | "crores";
  revenue: number;
  profit: number;
  note?: string;
}

interface IncorporationFiling extends BaseFiling {
  form: "Incorporation";
  directors: string[];
  capital_inr: number;
}

interface AnnualReturnFiling extends BaseFiling {
  form: "Annual return";
  shareholders: number;
}

interface ShareAllotmentFiling extends BaseFiling {
  form: "Share allotment";
  shares: number;
  raised_inr: number;
}

interface LoanFiling extends BaseFiling {
  form: "Loan registered" | "Loan repaid";
  lender: string;
  amount_inr: number;
}

interface DirectorFiling extends BaseFiling {
  form: "Director joined" | "Director left";
  name: string;
}

type Filing =
  | AccountsFiling
  | IncorporationFiling
  | AnnualReturnFiling
  | ShareAllotmentFiling
  | LoanFiling
  | DirectorFiling;
```



One refinement for implementation: the source schema should validate each filing according to its form, and unknown forms should be preserved and reported rather than discarded.

Also, `financial_year` must remain nullable. Incorporation and many corporate events don't belong to a financial year.

## 2.3 Internal normalized data model

This is where the architecture becomes interesting.

We should maintain two versions of the data:

**Layer A — Original source records**

Never modify the original JSON.

**Layer B — Normalized records**

Convert dates, units and filing classifications into consistent internal representations.

For example:

<box border radius="lg" padding={3} gap={2}>
  **Original filing**
  ```json
  {
    "id": "S1042",
    "form": "Accounts",
    "financial_year": "2017-18",
    "unit": "lakhs",
    "revenue": 96.4,
    "profit": 4.1
  }
  ```
  <row align="center" justify="center">
    <icon name="arrow-down" color="success" size="xl"/>
  </row>
  **Normalized financial record**
  ```json
  {
    "filingId": "S1042",
    "financialYear": "2017-18",
    "revenueInr": 9640000,
    "profitInr": 410000,
    "sourceUnit": "lakhs",
    "normalizationStatus": "valid"
  }
  ```
  <badge color="success">Original values preserved</badge>
</box>

This separation gives us traceability.

If somebody questions a displayed financial figure, we can show exactly which filing supplied it and how we normalized it.

# 3. Anomaly detection and handling rules

This is arguably the most important part of the assignment.

I identified **at least nine distinct data-quality or interpretation issues** in the supplied dataset.

Let's go through them carefully.

## 3.1 Anomaly register

<box border radius="lg" padding={3} gap={3}>
  <row align="center" justify="between">
    **Detected issues**
    <badge color="warning">Review required</badge>
  </row>
  <title size="2xl" color="warning" tabularNums>9+</title>
  <text color="secondary" size="xs">Distinct issue categories identified from the supplied records. Some contain multiple affected filings.</text>
  <divider color="subtle"/>
  **A01 — Duplicate filing ID**

  <badge color="danger">High priority</badge>
  Filing `S1081` appears twice.

  - One date: `29/10/2019`
  - Another date: `2019-10-29`
  - Both contain identical financial information.

  **Handling:** Normalize both dates to ISO format, identify identical records, flag the duplicate and retain one canonical record for calculations. Preserve both original entries in the downloadable source data.

  <divider color="subtle"/>
  **A02 — Conflicting financial statements**

  <badge color="danger">High priority</badge>
  FY2021-22 contains two accounts filings:

  | Filing | Revenue | Profit |
  |---|---:|---:|
  | S1166 | ₹4.029 Cr | ₹31.5 L |
  | S1171 | ₹4.129 Cr | ₹29.8 L |

  `S1171` is marked Revised and was filed later.

  **Handling:** Use S1171 as the primary financial record, because it explicitly identifies itself as revised and is later filed. Retain S1166 as a superseded version and display the difference.

  <divider color="subtle"/>
  **A03 — Mixed financial units**

  <badge color="warning">Medium priority</badge>
  The dataset contains rupees, lakhs and crores.

  **Handling:** Normalize all financial figures into INR using:

  \[
  INR = Value \times Multiplier
  \]

  | Unit | Multiplier |
  |---|---:|
  | Rupees | 1 |
  | Lakhs | 100,000 |
  | Crores | 10,000,000 |

  Never compare raw values before normalization.

  <divider color="subtle"/>
  **A04 — Inconsistent date formats**

  <badge color="warning">Medium priority</badge>
  `29/10/2019` and `2019-10-29` represent the same date.

  **Handling:** Support explicitly recognized formats and convert valid dates to ISO 8601 (`YYYY-MM-DD`). Reject ambiguous or invalid dates instead of guessing.

  <divider color="subtle"/>
  **A05 — Loan repayment before registration**

  <badge color="danger">High priority</badge>
  - Loan repaid: S1190 — 30 June 2019.
  - Loan registered: S1102 — 20 January 2020.

  The repayment appears before the registration.

  **Handling:** Flag a chronological inconsistency. Do not reorder the source records or assume that either date is incorrect. The actual relationship between the two records needs verification.

  <divider color="subtle"/>
  **A06 — Missing financial year**

  <badge color="warning">Medium priority</badge>
  There is no Accounts filing for FY2020-21.

  **Handling:** Display a missing-year gap in the financial timeline. Do not interpolate or estimate revenue or profit.

  Important distinction: absence of a filing in this dataset does not prove that the company did not operate.

  <divider color="subtle"/>
  **A07 — Extreme revenue movement**

  <badge color="danger">High priority</badge>
  FY2022-23 reports ₹6.38 Cr revenue.

  FY2023-24 reports ₹8.91 L revenue.

  This represents an apparent decline of approximately 98.6%.

  **Handling:** Flag an unusual financial movement. Verify the original unit and source filing. Do not automatically change lakhs to crores.

  <divider color="subtle"/>
  **A08 — Negative profitability**

  <badge color="warning">Business observation</badge>
  - FY2016-17: loss of ₹3.10 L.
  - FY2019-20: loss of ₹22.60 L.

  **Handling:** Display negative profit values as losses. Do not hide them or convert them to zero.

  <divider color="subtle"/>
  **A09 — Corporate events and financial-year attribution**

  <badge color="info">Interpretation check</badge>
  Some records have `financial_year: null`, including director changes, loan transactions and share allotment.

  **Handling:** These events should appear under their actual filing dates, not be forced into an invented financial year.
</box>

## 3.2 Additional checks worth implementing

Beyond the obvious anomalies, I would implement these checks:

| Check | Why it matters |
|---|---|
| Missing required fields | Prevent incomplete records from being treated as valid |
| Unknown filing type | Avoid silently dropping new filing categories |
| Negative revenue | Flag potentially invalid financial information |
| Invalid monetary values | Prevent NaN, Infinity and malformed numbers |
| Duplicate filing content | Detect identical records even if IDs differ |
| Revised filing without original | Flag incomplete revision history |
| Unmatched loan transactions | Avoid assuming two transactions represent the same loan |
| Director events without matching history | Avoid inventing director tenure |

These should be separated into three categories:

- **Data errors:** Invalid or structurally inconsistent records.
- **Data warnings:** Unusual or missing information requiring verification.
- **Business observations:** Genuine reported financial developments, such as losses or declining revenue.

That distinction is important. A company making a loss is not a data error.

## 3.3 Financial calculations using your actual dataset

Let's normalize the financial records.

<text color="secondary" size="xs">All values below are calculated from the supplied records, using the later revised FY2021-22 filing as the primary version. Amounts rounded for display.</text>

| Financial year | Revenue (₹ Cr) | Profit (₹ L) |
|---|---:|---:|
| 2016-17 | 0.184 | -3.10 |
| 2017-18 | 0.964 | 4.10 |
| 2018-19 | 2.147 | 18.20 |
| 2019-20 | 1.983 | -22.60 |
| 2020-21 | Missing | Missing |
| 2021-22 | 4.129 | 29.80 |
| 2022-23 | 6.380 | 54.00 |
| 2023-24 | 0.0891 | 0.77 |
| 2024-25 | 11.246 | 102.30 |

<box border radius="lg" padding={3} gap={2}>
  **Revenue trend**
  <Chart content={{"chartType":"line","meta":{"description":"Revenue in ₹ crore. Missing FY2020-21 intentionally omitted; the chart connects reported points, so the gap must be identified separately in the interface."},"xKey":"year","series":[{"dataKey":"revenue","label":"Revenue","valueSuffix":" Cr"}],"data":[{"year":"2016-17","revenue":0.184},{"year":"2017-18","revenue":0.964},{"year":"2018-19","revenue":2.147},{"year":"2019-20","revenue":1.983},{"year":"2021-22","revenue":4.129},{"year":"2022-23","revenue":6.38},{"year":"2023-24","revenue":0.0891},{"year":"2024-25","revenue":11.246}]}}/>
  <text color="secondary" size="xs">Illustrative rendering of the actual supplied data. A production chart should visibly mark missing years and suspicious values.</text>
</box>
<box border radius="lg" padding={3} gap={2}>
  **Profit / loss trend**
  <Chart content={{"chartType":"bar","meta":{"description":"Net profit in ₹ lakhs. Negative values represent losses."},"xKey":"year","series":[{"dataKey":"profit","label":"Net profit","valueSuffix":" L"}],"data":[{"year":"2016-17","profit":-3.1},{"year":"2017-18","profit":4.1},{"year":"2018-19","profit":18.2},{"year":"2019-20","profit":-22.6},{"year":"2021-22","profit":29.8},{"year":"2022-23","profit":54},{"year":"2023-24","profit":0.77},{"year":"2024-25","profit":102.3}]}}/>
</box>

### What does the financial story tell us?

There are five meaningful observations:

1. **Early growth:** Revenue increased from ₹1.84 lakh in FY2016-17 to ₹2.147 crore in FY2018-19.
2. **Profitability setback:** The company reported a loss of ₹22.60 lakh in FY2019-20.
3. **Recovery:** FY2021-22 through FY2022-23 shows improving revenue and positive profits.
4. **Major anomaly:** FY2023-24 revenue drops to ₹8.91 lakh, despite positive profit.
5. **Strong reported rebound:** FY2024-25 revenue rises to ₹11.246 crore and profit reaches ₹1.023 crore.

Notice that FY2024-25 revenue is approximately 126 times FY2023-24 revenue. That is an extraordinary movement, and we should flag it for verification.

**Important financial interpretation rule:** We can describe what the figures show. We cannot claim why revenue increased or declined unless the filings provide evidence of the cause.

## 3.4 Rules for financial calculations

I recommend the following:

- Revenue growth = `(Current revenue - Previous revenue) / Previous revenue × 100`.
- Net profit margin = `(Net profit / Revenue) × 100`.
- When the previous revenue is zero, growth is undefined.
- When the previous year is missing, growth is unavailable.
- When the previous revenue is negative, do not present an ordinary revenue-growth percentage.
- Negative profit must remain negative.
- Every financial comparison must use the selected canonical accounts filing.
- Suspicious values remain visible but receive a warning.

For FY2023-24 and FY2024-25, we should show the mathematically calculated movement while explicitly marking it as an unverified extreme change. This is better than suppressing the number or pretending the anomaly does not exist.

---

# 4. Company timeline and event interpretation

The financial chart is only one part of the story.

We also need to construct the company's corporate history.

Based on the supplied records, this is the timeline I recommend.

| Date | Event | Interpretation |
|---|---|---|
| 11 Jul 2016 | Incorporated | Initial capital ₹1 lakh; two directors recorded |
| 28 Oct 2017 | FY2016-17 accounts | Initial reported loss |
| 29 Nov 2018 | FY2017-18 annual return | Two shareholders reported |
| 15 Feb 2019 | Share allotment | ₹45 lakh raised |
| 29 Oct 2019 | FY2018-19 accounts | Revenue increased |
| 20 Jan 2020 | Loan registered | ₹1.2 crore reported |
| 30 Jun 2019 | Loan repaid | Chronological inconsistency with registration |
| 2 Dec 2020 | Director changes | Arvind Rao left; Farah Khan joined |
| 12 Jan 2021 | FY2019-20 accounts | Reported loss |
| 15 Dec 2022 | Revised FY2021-22 accounts | Revised financial figures |
| 28 Nov 2023 | FY2022-23 annual return | Five shareholders reported |
| 29 Oct 2023 | FY2022-23 accounts | Revenue ₹6.38 crore |
| 30 Oct 2024 | FY2023-24 accounts | Unusually low reported revenue |
| 30 Oct 2025 | FY2024-25 accounts | Strong reported financial rebound |

A critical detail: the original filing array is not in chronological order. The application must sort valid dates for display without modifying the underlying records.

Also, the filing date and financial year are different concepts. An FY2022-23 filing submitted in October 2023 belongs to the FY2022-23 financial reporting period, even though it was submitted later.

---

# 5. System architecture

Now let's translate these requirements into an actual engineering design.

My recommendation is a **modular frontend architecture with a deterministic data-processing engine**.

We do not need a database, authentication, external MCA API or an LLM backend for this assignment.

## 5.1 Architecture overview

<box border radius="lg" padding={3} gap={2}>
  <title size="lg">FileSure Company Story Engine</title>
  <box background="surface-secondary" radius="md" padding={3} align="center">
    <icon name="file-json" size="xl"/>
    **Source JSON**
    <text color="secondary" size="xs">Tarangini Packaging · Original filings</text>
  </box>
  <box align="center"><icon name="arrow-down" color="secondary"/></box>
  <box border radius="md" padding={3} align="center">
    **1. Ingestion layer**
    <text color="secondary" size="xs">JSON parsing · Schema validation · Error handling</text>
  </box>
  <box align="center"><icon name="arrow-down" color="secondary"/></box>
  <box border radius="md" padding={3} align="center">
    **2. Normalization layer**
    <text color="secondary" size="xs">Date parsing · Unit conversion · Type classification</text>
  </box>
  <box align="center"><icon name="arrow-down" color="secondary"/></box>
  <box border radius="md" padding={3} align="center">
    **3. Intelligence layer**
    <grid columns={2} gap={2}>
      <grid-item background="surface-secondary" radius="md" padding={2}>
        <icon name="chart-line" size="lg"/>
        <text weight="medium" size="xs">Financial engine</text>
      </grid-item>
      <grid-item background="surface-secondary" radius="md" padding={2}>
        <icon name="alert-triangle" size="lg"/>
        <text weight="medium" size="xs">Anomaly engine</text>
      </grid-item>
      <grid-item background="surface-secondary" radius="md" padding={2}>
        <icon name="calendar-days" size="lg"/>
        <text weight="medium" size="xs">Timeline engine</text>
      </grid-item>
      <grid-item background="surface-secondary" radius="md" padding={2}>
        <icon name="book-open" size="lg"/>
        <text weight="medium" size="xs">Story engine</text>
      </grid-item>
    </grid>
  </box>
  <box align="center"><icon name="arrow-down" color="secondary"/></box>
  <box background="surface" border={{size:1,color:"#16A36A"}} radius="md" padding={3} align="center">
    **4. Presentation layer**
    <text color="secondary" size="xs">Company overview · Charts · Timeline · Alerts · Filing explorer</text>
  </box>
  <box align="center"><icon name="arrow-down" color="secondary"/></box>
  <box background="surface-secondary" radius="md" padding={3} align="center">
    **5. Export layer**
    <text color="secondary" size="xs">Download original JSON · Source references</text>
  </box>
</box>

## 5.2 Internal module responsibilities

| Module | Responsibility |
|---|---|
| `ingestion.ts` | Read and parse source JSON |
| `schema.ts` | Validate filing structures using Zod |
| `normalizer.ts` | Normalize units, dates and records |
| `deduplication.ts` | Identify duplicate records |
| `financial-engine.ts` | Calculate revenue, profit, margin and growth |
| `anomaly-engine.ts` | Detect data inconsistencies |
| `timeline-engine.ts` | Generate chronological events |
| `story-engine.ts` | Convert verified findings into readable explanations |
| `export.ts` | Download original JSON |
 
The modules should not depend on React. This is important because we want the data engine to be independently testable.

## 5.3 Suggested project structure

```text
filesure-company-story/
│
├── public/
│   └── company-filings.json
│
├── src/
│   ├── components/
│   │   ├── CompanyHeader.tsx
│   │   ├── ExecutiveSummary.tsx
│   │   ├── FinancialCharts.tsx
│   │   ├── CompanyTimeline.tsx
│   │   ├── AnomalyPanel.tsx
│   │   ├── FilingExplorer.tsx
│   │   └── JsonDownload.tsx
│   │
│   ├── engine/
│   │   ├── ingestion.ts
│   │   ├── schema.ts
│   │   ├── normalizer.ts
│   │   ├── deduplication.ts
│   │   ├── financial-engine.ts
│   │   ├── anomaly-engine.ts
│   │   ├── timeline-engine.ts
│   │   └── story-engine.ts
│   │
│   ├── hooks/
│   │   └── useCompanyData.ts
│   │
│   ├── types/
│   │   └── company.ts
│   │
│   ├── utils/
│   │   ├── currency.ts
│   │   ├── dates.ts
│   │   └── calculations.ts
│   │
│   ├── tests/
│   │   ├── normalizer.test.ts
│   │   ├── financial-engine.test.ts
│   │   ├── anomaly-engine.test.ts
│   │   └── timeline-engine.test.ts
│   │
│   ├── App.tsx
│   └── main.tsx
│
├── ai-chats/
├── README.md
├── package.json
└── ...
```

# 6. How the story engine should work

This is an important architectural decision.

I would not allow an LLM to independently read the raw JSON and invent the company story.

Instead:

**Deterministic calculations → verified insights → readable narrative.**

For example:

<box border radius="lg" padding={3} gap={2}>
  **Input**
  ```json
  {
    "financial_year": "2023-24",
    "unit": "lakhs",
    "revenue": 8.91,
    "profit": 0.77
  }
  ```
  <divider color="subtle"/>
  **Data engine output**
  ```json
  {
    "revenue_inr": 891000,
    "profit_inr": 77000,
    "revenue_change_percent": -98.6,
    "anomaly": "EXTREME_REVENUE_CHANGE",
    "requires_review": true
  }
  ```
  <divider color="subtle"/>
  **Story engine output**

  "Reported revenue declined sharply in FY2023-24 compared with FY2022-23. The movement is unusually large and requires verification against the original accounts filing."
  <badge color="success">Traceable insight</badge>
</box>

The narrative can be generated through deterministic templates.

AI can help us design and refine these templates during development. We don't need an AI API call every time a user opens the page.

This gives us:

- Predictable calculations.
- No fabricated financial values.
- Lower hosting costs.
- Faster response.
- Easier testing.
- Better explainability.

# 7. User interface architecture

I would build a single-page experience with the following hierarchy.

<box border radius="lg" padding={3} gap={3}>
  <row align="center" justify="between">
    **FileSure**
    <badge color="success">Company intelligence</badge>
  </row>
  <divider color="subtle"/>
  <text color="secondary" size="xs">COMPANY PROFILE</text>
  <title size="2xl">Tarangini Packaging Private Limited</title>
  <text color="secondary" size="xs">Fictional company · Incorporated 11 July 2016</text>
  <row wrap="wrap" gap={2}>
    <badge>18 source records</badge>
    <badge>9 financial periods including gap</badge>
    <badge color="warning">Data review needed</badge>
  </row>
  <divider color="subtle"/>
  **01. Executive summary**

  A concise narrative explaining the company's historical development and latest reported performance.
  <grid columns={2} gap={2}>
    <grid-item background="surface-secondary" radius="md" padding={3}>
      <text color="secondary" size="xs">FY2024-25 Revenue</text>
      <title size="xl">₹11.25 Cr</title>
    </grid-item>
    <grid-item background="surface-secondary" radius="md" padding={3}>
      <text color="secondary" size="xs">FY2024-25 Profit</text>
      <title size="xl">₹1.02 Cr</title>
    </grid-item>
  </grid>
  <divider color="subtle"/>
  **02. Financial performance**

  Revenue and profit charts, with missing years and anomaly markers.
  <box background="surface-secondary" radius="md" padding={3}>
    <icon name="chart-no-axes-combined" size="2xl"/>
    <text color="secondary" size="xs">Financial visualization section</text>
  </box>
  <divider color="subtle"/>
  **03. Corporate history**

  Incorporation → Capital increase → Director changes → Loan records → Annual returns.
  <divider color="subtle"/>
  **04. Data quality and risk observations**

  <row justify="between">
    Duplicate filings
    <badge color="danger">1 issue</badge>
  </row>
  <row justify="between">
    Conflicting accounts
    <badge color="danger">1 issue</badge>
  </row>
  <row justify="between">
    Missing financial year
    <badge color="warning">1 issue</badge>
  </row>
  <row justify="between">
    Unusual financial movement
    <badge color="warning">2 periods</badge>
  </row>
  <divider color="subtle"/>
  **05. Original filings**

  Expandable filing records, original IDs, filing dates and download option.
  <button block color="secondary" variant="outline" onClick={() => {}}> <icon name="file-json" size="sm"/> JSON download preview </button>
  <caption color="secondary">Illustrative layout, not the implemented application.</caption>
</box>

For desktop, we can use a comfortable two-column layout for financial insights and the anomaly panel.

For mobile:

- Single-column layout.
- Stacked financial cards.
- Horizontally scrollable chart where necessary.
- Expandable timeline events.
- No fixed-width tables.
- Easily accessible JSON download.

# 8. Testing and acceptance criteria

We need to test more than whether the page loads.

I recommend these tests before deployment.

| Test | Expected result |
|---|---|
| Valid company JSON | Company story renders |
| Empty filings array | Empty state, no crash |
| Invalid JSON syntax | Readable parsing error |
| Missing company name | Validation warning |
| Duplicate S1081 | Duplicate detected |
| Revised S1171 | Correct version selected |
| Rupees/lakhs/crores | Identical normalization rules |
| Negative profit | Loss correctly represented |
| Missing FY2020-21 | Visible data gap |
| Invalid filing date | Invalid date flagged |
| Very long history | Interface remains usable |
| Unknown filing type | Preserved and flagged |
| JSON download | Original source data downloaded |
| Mobile width | No horizontal page overflow |

### Critical acceptance criteria

I would not consider the application finished until:

1. Every displayed financial number can be traced to a filing.
2. Duplicate and revised records are handled differently.
3. Missing data is never represented as zero.
4. Suspicious financial movements remain visible.
5. Timeline events are chronologically ordered.
6. Original source JSON can be downloaded.
7. The page works without authentication.
8. Mobile and desktop layouts both work.

---

# 9. Final engineering decisions

Here are the decisions I would freeze before implementation.

| Decision | Selected approach |
|---|---|
| Frontend | React + TypeScript |
| Build tool | Vite |
| Styling | Tailwind CSS |
| UI charts | Recharts |
| Validation | Zod |
| Icons | Lucide |
| Processing | Browser-based deterministic engine |
| AI runtime | Not required |
| Backend | Not required |
| Database | Not required |
| Deployment | Vercel |
| Testing | Vitest |
| Source of truth | Original JSON |

## Two important corrections before implementation

**1. Loan chronology:** In the timeline, the repayment dated June 2019 must appear before the registration dated January 2020. The anomaly engine must flag this contradiction, not rearrange the dates to make the loan history look logical.

**2. JSON integrity:** Your pasted example contains formatting escape characters from the message. The actual file in `public/company-filings.json` must be valid JSON without HTML entities or extraneous backslashes.

Also, keep the original dataset at 18 records. Don't delete the duplicate just to make the dataset cleaner.

---

# 10. Our planning deliverable is ready

<box border radius="lg" padding={3} gap={3}>
  <title size="xl">FileSure — Engineering Blueprint v1</title>
  <badge color="success">Planning complete</badge>
  <list marker="none" gap={2}>
    <list-item marker={<icon name="check-circle-filled" color="success"/>}>
      Requirements and customer journey defined.
    </list-item>
    <list-item marker={<icon name="check-circle-filled" color="success"/>}>
      Source data and normalized schema designed.
    </list-item>
    <list-item marker={<icon name="check-circle-filled" color="success"/>}>
      Nine major anomaly categories identified.
    </list-item>
    <list-item marker={<icon name="check-circle-filled" color="success"/>}>
      Financial normalization and calculation rules defined.
    </list-item>
    <list-item marker={<icon name="check-circle-filled" color="success"/>}>
      Corporate timeline interpretation established.
    </list-item>
    <list-item marker={<icon name="check-circle-filled" color="success"/>}>
      Modular system architecture designed.
    </list-item>
    <list-item marker={<icon name="check-circle-filled" color="success"/>}>
      UI structure and testing criteria established.
    </list-item>
  </list>
  <divider color="subtle"/>
  **Next milestone: Implementation**
  <title size="2xl">Build the data intelligence engine first.</title>
  Start with schema validation, date normalization, unit conversion, duplicate detection, revised filing selection and financial calculations. Build the UI only after these outputs are verified.
</box>

### My advice, BALA.

One thing I really want you to understand: this assignment is not won by writing the most code or adding the most AI features.

It's won by demonstrating that you can take unreliable information, reason about it, build a reliable system around it and communicate the result clearly.

That's exactly the mindset of a good Applied AI / Product Engineer.

**Next, we should implement the data engine and create automated tests against all 18 original filings before touching the visual interface.** That's our foundation. 🚀

## You

I need the prompt for this

1. **0–20 minutes: Understand and plan**
   - Analyse requirements.
   - Define data schema.
   - Decide anomaly-handling rules.
   - Create architecture.

     20 min
2. **20–50 minutes: Build data engine**
   - JSON ingestion.
   - Validation.
   - Financial calculations.
   - Duplicate and missing-data detection.

     30 min
3. **50–110 minutes: Build interface**
   - Company overview.
   - Financial charts.
   - Timeline.
   - Anomaly reports.
   - JSON download.

     60 min
4. **110–140 minutes: Polish and test**
   - Mobile responsiveness.
   - Empty and invalid states.
   - Long dataset handling.
   - Verify calculations.

     30 min
5. **140–165 minutes: Deploy**
   - Push to GitHub.
   - Deploy to Vercel.
   - Test public access.

     25 min
6. **165–180 minutes: Submission preparation**
   - Verify AI chat exports.
   - Record video.
   - Check all deliverables.

Make this into 6 phases, and for every phase I need to provide the report.md preparations for the&#x20;

submission for the task submissions!

## ChatGPT

DAAAA! 🔥 This is exactly how I want you to approach the FileSure assignment.

We're going to create a **6-Phase AI Engineering Workflow**, where every phase has:

1. A dedicated AI prompt.
2. Specific tasks and implementation requirements.
3. Verification and testing instructions.
4. A mandatory `report.md` deliverable.
5. Evidence of decisions, AI corrections and completed work.

The most important rule: **AI must not move to the next phase until the current phase is implemented, verified and documented.**

I recommend using Cursor, Claude Code or an AI coding agent that can inspect and modify your repository.

# FileSure — Six-Phase Execution System

<box border radius="lg" padding={3} gap={3}>
  <title size="xl">Project execution roadmap</title>
  {#each [{n:"01",t:"Understand & Plan",d:"Requirements, schema, anomaly rules, architecture",time:"20 min"},{n:"02",t:"Build Data Engine",d:"Ingestion, validation, normalization, calculations",time:"30 min"},{n:"03",t:"Build Interface",d:"Company story, charts, timeline, anomalies, export",time:"60 min"},{n:"04",t:"Polish & Test",d:"Responsive design, edge cases, correctness",time:"30 min"},{n:"05",t:"Deploy & Verify",d:"GitHub, Vercel, public access",time:"25 min"},{n:"06",t:"Submission & Presentation",d:"AI chat exports, video, final reports",time:"15 min"}] as p}
    <row align="center" gap={3}>
      <box background="surface-secondary" radius="md" size="44px" align="center" justify="center">
        <title size="lg" tabularNums>{p.n}</title>
      </box>
      <box flex="1" gap={1}>
        **{p.t}**
        <text color="secondary" size="xs">{p.d}</text>
      </box>
      <badge>{p.time}</badge>
    </row>
  {/each}
  <divider color="subtle"/>
  <row justify="between">
    **Total execution time**
    <title size="xl" color="success">180 min</title>
  </row>
</box>

# 1. First establish the master instructions

Before starting Phase 1, give your AI coding agent this master prompt.

<WritingBlock id="73101" variant="document"># FILESURE — MASTER PROJECT INSTRUCTIONS

You are my Senior Product Engineer, Software Architect, Data Engineer, QA Engineer and Technical Reviewer.

We are building a production-quality prototype for the FileSure take-home assignment.

## Project objective

Build a responsive web application that transforms fictional Indian company MCA filings into an understandable company story.

The application must:

1. Explain the company's history year by year.
2. Visualize revenue and profit changes.
3. Identify data inconsistencies, missing information and unusual financial movements.
4. Explain how detected issues were handled.
5. Work on desktop and mobile.
6. Allow users to download the original filings as JSON.

## Reference dataset

Use the exact fictional company and dataset supplied in this project:

Tarangini Packaging Private Limited.

The original dataset contains 18 filing records. Preserve the original records and their values.

Do not silently change financial information, dates, filing IDs, or source records.

## Recommended technology

- React
- TypeScript
- Vite
- Tailwind CSS
- Recharts
- Zod
- Lucide Icons
- Vitest
- GitHub
- Vercel

Use this stack unless the existing repository provides a strong reason to retain another compatible choice.

## Engineering principles

1. Accuracy over visual appearance.
2. Deterministic financial calculations.
3. Transparent anomaly handling.
4. Modular architecture.
5. Strong TypeScript typing.
6. Testable business logic.
7. Responsive, professional UI.
8. No fabricated company information.
9. No silent data corrections.
10. Every important insight must be traceable to its source filing.

AI-generated narratives must be grounded in verified calculations and source records.

Do not introduce an unnecessary backend, database, authentication system, external MCA integration or paid AI API.

## Six-phase workflow

Execute the project in six separate phases.

- Phase 1: Understand and Plan.
- Phase 2: Build Data Engine.
- Phase 3: Build Interface.
- Phase 4: Polish and Test.
- Phase 5: Deploy and Verify.
- Phase 6: Submission and Presentation.

Do not skip phases or claim a task is complete without evidence.

## Mandatory documentation

Create and maintain these files:

- reports/phase-01-planning.md
- reports/phase-02-data-engine.md
- reports/phase-03-interface.md
- reports/phase-04-testing.md
- reports/phase-05-deployment.md
- reports/phase-06-submission.md

Every phase must have a complete report.md deliverable.

Reports must contain:
- Objective.
- Work completed.
- Technical decisions.
- Files created or modified.
- Tests and verification results.
- Problems identified.
- Problems resolved.
- Remaining limitations.
- Evidence.
- Completion status.

Do not invent test results, deployment URLs, screenshots, or completed work.

## AI collaboration

Work as an engineering partner, not an autonomous code generator.

Explain important decisions, identify incorrect assumptions, challenge weak implementation choices and correct your own mistakes.

When you encounter ambiguity, document it instead of inventing an answer.

Preserve the actual AI conversation history. Never reconstruct or fabricate chat transcripts.

## Phase control

Before implementing a phase:
1. Read the relevant existing reports.
2. Inspect the current repository.
3. Identify dependencies and previous decisions.

After implementing a phase:
1. Run appropriate checks.
2. Inspect the actual changes.
3. Update the phase report.
4. Identify unresolved issues.
5. Provide a concise completion summary.

Never mark an unverified task as complete.

Wait for my explicit instruction before starting the next phase.

Our goal is a credible, polished product that could be demonstrated to FileSure's engineering team.</WritingBlock>

---

# 2. Phase-by-phase execution prompts

Each prompt below should be given separately.

## Phase 01 — Understand and Plan

<row align="center" gap={2}>
  <badge color="success">Phase 01</badge>
  <badge>20 minutes</badge>
</row>

**Objective:** Understand the assignment before writing implementation code.

<WritingBlock id="73102" variant="document"># PHASE 01 — REQUIREMENTS, DATA MODELLING AND ARCHITECTURE

Act as a Senior Product Engineer and Software Architect.

Your task is to thoroughly analyse the FileSure take-home assignment and prepare the complete technical implementation blueprint.

Do not start application implementation yet.

## 1. Requirements analysis

Analyse the complete assignment.

Identify:
- Target users: business owners, CAs and lawyers.
- Core user problems.
- Functional requirements.
- Non-functional requirements.
- Mandatory deliverables.
- Expected user journey.
- Acceptance criteria.

Explain how a first-time visitor should understand a company's story within one minute.

## 2. Dataset analysis

Inspect the supplied Tarangini Packaging Private Limited JSON dataset.

There are 18 original filing records.

Analyse:
- Every filing type.
- Every field.
- Data types.
- Nullable fields.
- Financial units.
- Date formats.
- Filing chronology.
- Duplicate IDs.
- Revised filings.
- Missing financial periods.
- Conflicting records.
- Financial anomalies.

Do not modify the source dataset.

## 3. Data schema design

Design:
- Original source schema.
- TypeScript interfaces.
- Discriminated filing unions.
- Zod validation schemas.
- Normalized internal data model.
- Anomaly result model.
- Financial result model.
- Timeline event model.

Preserve unknown filing types and source metadata.

## 4. Anomaly-handling rules

Create a documented anomaly register.

At minimum, examine:
- Duplicate filing IDs.
- Identical duplicate records.
- Revised financial statements.
- Conflicting financial records.
- Mixed financial units.
- Inconsistent date formats.
- Missing financial years.
- Chronological loan inconsistencies.
- Negative profits.
- Unusual revenue changes.
- Invalid financial values.
- Unknown filing types.

For every issue specify:
1. Detection condition.
2. Severity.
3. Source filing references.
4. Handling strategy.
5. User-facing explanation.
6. Whether the issue affects calculations.

Distinguish data errors, warnings and business observations.

Do not automatically correct suspicious financial figures.

## 5. Financial methodology

Define:
- INR normalization.
- Revenue calculations.
- Profit calculations.
- Year-over-year growth.
- Net profit margin.
- Missing-value handling.
- Revised filing selection.
- Financial comparison restrictions.

Use deterministic calculations.

## 6. System architecture

Design a modular React + TypeScript architecture.

Define:
- Data ingestion.
- Validation.
- Normalization.
- Deduplication.
- Financial engine.
- Anomaly engine.
- Timeline engine.
- Story engine.
- Presentation components.
- JSON export.

Provide a Mermaid architecture diagram.

## 7. UI planning

Define the page hierarchy:
- Company identity.
- Executive summary.
- Financial overview.
- Corporate timeline.
- Data-quality observations.
- Original filing explorer.
- JSON download.

Explain desktop and mobile layouts.

## 8. Repository planning

Propose the complete folder structure, dependencies and testing strategy.

## 9. Mandatory report

Create:

reports/phase-01-planning.md

Include:
- Executive summary.
- Requirements matrix.
- Dataset analysis.
- Schema definitions.
- Anomaly register.
- Financial methodology.
- Architecture diagram.
- UI blueprint.
- Technology decisions.
- Acceptance criteria.
- Known risks and assumptions.

## Constraints

Do not implement the application yet.

Do not fabricate data.

Do not assume that a missing filing means the company did not operate.

Do not assume that a suspicious figure is incorrect.

Finish by providing a phase completion report and wait for my instruction to proceed to Phase 02.</WritingBlock>

**Expected output:**

`reports/phase-01-planning.md`

This report becomes the engineering specification for the entire project.

---

## Phase 02 — Build Data Engine

<row align="center" gap={2}>
  <badge color="success">Phase 02</badge>
  <badge>30 minutes</badge>
</row>

**Objective:** Build the reliable foundation before designing the UI.

<WritingBlock id="73103" variant="document"># PHASE 02 — DATA INGESTION AND INTELLIGENCE ENGINE

Act as a Senior TypeScript Data Engineer.

Read and follow:

reports/phase-01-planning.md

Inspect the existing repository before making changes.

Implement the complete data-processing engine for the Tarangini Packaging dataset.

## 1. JSON ingestion

Implement:
- Source JSON loading.
- JSON parsing.
- Input validation.
- Empty dataset handling.
- Malformed JSON handling.
- Missing required field handling.
- Unknown filing type preservation.

The original dataset must remain unchanged.

## 2. Schema validation

Implement TypeScript types and Zod schemas.

Validate:
- Company metadata.
- Filing identifiers.
- Filing types.
- Dates.
- Financial years.
- Financial amounts.
- Type-specific fields.

Support nullable financial years.

Do not reject a complete dataset just because an individual record has an issue. Report recoverable record-level problems while preserving the original input.

## 3. Normalization

Implement:
- Date normalization.
- Currency/unit normalization.
- Filing classification.
- Financial-year parsing.
- Consistent internal representations.

Normalize financial figures into INR.

Supported units:
- rupees
- lakhs
- crores

Never overwrite original values.

## 4. Deduplication

Detect:
- Duplicate filing IDs.
- Identical duplicate records.
- Conflicting records sharing an ID.

Implement documented deterministic selection rules.

For the supplied S1081 duplicate:
- Recognize the two different date representations.
- Normalize dates.
- Identify identical filing content.
- Select one canonical record for analysis.
- Preserve both source records.

For FY2021-22:
- Identify S1166 and S1171.
- Recognize the Revised note.
- Use S1171 as the primary record.
- Retain S1166 as superseded history.
- Document the decision.

Never apply a general rule that the latest filing always wins without considering revision evidence.

## 5. Financial engine

Implement:
- Revenue by financial year.
- Profit/loss by financial year.
- Revenue growth.
- Profit changes.
- Net profit margins.
- Missing financial period identification.

Rules:
- Never treat missing as zero.
- Preserve negative profits.
- Avoid invalid growth percentages.
- Exclude unresolved conflicting values from canonical calculations.
- Keep suspicious values visible with review warnings.

## 6. Anomaly engine

Implement reusable anomaly detection functions.

Every finding must include:
- Unique anomaly identifier.
- Severity.
- Category.
- Explanation.
- Affected filing IDs.
- Detection reason.
- Handling decision.
- Calculation impact.
- Verification status.

Implement the anomaly rules from Phase 01.

## 7. Timeline engine

Generate chronological corporate events from all filing types.

Sort by actual filing date.

Do not modify source record ordering.

## 8. Testing

Write Vitest tests for:
- JSON ingestion.
- Schema validation.
- Unit conversion.
- Date parsing.
- Duplicate detection.
- Revised filing selection.
- Financial calculations.
- Missing financial years.
- Negative profits.
- Anomaly detection.
- Timeline ordering.
- Unknown filing types.

Run the tests and report actual results.

## 9. Mandatory report

Create:

reports/phase-02-data-engine.md

Document:
- Implemented modules.
- Data flow.
- Normalization rules.
- Deduplication decisions.
- Financial calculations.
- Detected anomalies.
- Test cases.
- Actual test results.
- Remaining limitations.

Include the expected normalized financial records and detected anomaly IDs.

## Constraints

Do not build the UI in this phase.

Do not modify the original JSON.

Do not fabricate financial information.

Do not claim tests passed unless they actually ran successfully.

At completion, provide a concise implementation summary and wait for approval before Phase 03.</WritingBlock>

**Expected output:** A working, tested intelligence engine and `reports/phase-02-data-engine.md`.

---

## Phase 03 — Build Interface

<row align="center" gap={2}>
  <badge color="success">Phase 03</badge>
  <badge>60 minutes</badge>
</row>

**Objective:** Turn the data engine into a premium corporate intelligence product.

<WritingBlock id="73104" variant="document"># PHASE 03 — FILESURE COMPANY STORY INTERFACE

Act as a Senior Frontend Engineer and Product Designer.

Read:
- reports/phase-01-planning.md
- reports/phase-02-data-engine.md

Inspect the implemented data engine and reuse its outputs.

Do not duplicate financial calculations inside React components.

## 1. Design direction

Build a polished, professional financial intelligence interface appropriate for FileSure.

Target users:
- Chartered Accountants.
- Corporate lawyers.
- Business owners.

Visual direction:
- Premium financial software.
- Restrained professional colour palette.
- Excellent typography.
- Consistent spacing.
- Clear hierarchy.
- Subtle interactions.
- Minimal unnecessary animations.

Avoid:
- Generic AI dashboard appearance.
- Excessive gradients.
- Unnecessary glassmorphism.
- Overcrowded cards.
- Decorative elements without purpose.

## 2. Company overview

Display:
- Company name.
- Incorporation date.
- Company identity.
- Number of source filings.
- Reporting period coverage.
- Data-quality status.
- Latest reported financial performance.

Create a concise executive summary grounded in actual dataset evidence.

## 3. Financial visualizations

Implement:
- Revenue trend chart.
- Profit/loss chart.
- Financial year labels.
- Missing-data indicators.
- Suspicious movement markers.
- Clear currency units.
- Useful chart tooltips.

Use Recharts.

Never visualize missing values as zero.

Use canonical financial records from the data engine.

## 4. Corporate timeline

Show events chronologically.

Include:
- Incorporation.
- Share allotments.
- Director appointments and departures.
- Loan registration and repayment.
- Annual returns.
- Financial statement filings.

Display filing date, filing ID and event explanation.

Allow users to inspect source records.

## 5. Anomaly reports

Build a dedicated data-quality section.

For every finding display:
- Severity.
- Issue category.
- Explanation.
- Affected filing IDs.
- Detection reason.
- Handling decision.
- Whether the issue affects financial calculations.

Clearly distinguish data-quality problems from genuine business observations.

## 6. Original filings explorer

Provide an expandable filing list.

Users should be able to:
- Browse all source records.
- Identify filing types.
- View filing IDs.
- Inspect dates and source values.
- Understand duplicate and revised records.

## 7. JSON download

Implement a functional download button.

Download the original JSON, not the transformed dataset.

Use a meaningful filename.

## 8. Responsive design

Build for:
- Mobile phones.
- Tablets.
- Desktop screens.

Mobile requirements:
- Single-column layout.
- Readable typography.
- No horizontal page overflow.
- Accessible buttons.
- Responsive charts.
- Expandable timeline.
- Usable filing explorer.

## 9. Interface states

Implement:
- Loading state.
- Empty company state.
- Invalid JSON state.
- Validation warning state.
- No anomaly state.
- Long filing history state.

## 10. Mandatory report

Create:

reports/phase-03-interface.md

Document:
- Screens and components implemented.
- Design decisions.
- Component architecture.
- Data-engine integration.
- Responsive behaviour.
- User interactions.
- JSON export implementation.
- Remaining UI limitations.

Include actual screenshots or other genuine visual evidence when available.

## Constraints

Do not hardcode calculated financial values into UI components.

Do not create fictional insights.

Do not hide anomalies to improve the appearance of the dashboard.

Do not claim functionality that has not been implemented.

At completion, summarize the interface and wait for approval before Phase 04.</WritingBlock>

**Expected output:** Fully functional responsive interface and `reports/phase-03-interface.md`.

---

## Phase 04 — Polish and Test

<row align="center" gap={2}>
  <badge color="success">Phase 04</badge>
  <badge>30 minutes</badge>
</row>

**Objective:** Find problems before the evaluators do.

<WritingBlock id="73105" variant="document"># PHASE 04 — QUALITY ASSURANCE AND PRODUCT POLISH

Act as a Senior QA Engineer and Frontend Performance Reviewer.

Read:
- reports/phase-01-planning.md
- reports/phase-02-data-engine.md
- reports/phase-03-interface.md

Inspect the actual implementation.

Your job is to challenge the application, not simply confirm that it works.

## 1. Functional testing

Test every major feature:
- Company overview.
- Financial calculations.
- Charts.
- Corporate timeline.
- Anomaly detection.
- Filing explorer.
- JSON download.

## 2. Financial verification

Independently recalculate the financial figures using the original source data.

Verify:
- INR normalization.
- Revenue totals by year.
- Profit/loss values.
- Growth percentages.
- Profit margins.
- Revised filing selection.
- Missing financial years.

Pay particular attention to:
- S1081 duplicate.
- S1166 and S1171.
- FY2020-21 missing accounts.
- Loan repayment chronology.
- FY2023-24 unusually low revenue.
- FY2024-25 reported revenue rebound.

Document any discrepancy.

## 3. Edge-case testing

Test:
- Empty JSON.
- Invalid JSON.
- Missing company metadata.
- Empty filings.
- Invalid dates.
- Null values.
- Negative profits.
- Zero revenue.
- Unknown filing types.
- Duplicate IDs with conflicting content.
- Very long filing history.
- Very long company names.
- Unusual financial values.

## 4. Responsive testing

Inspect:
- 360px mobile viewport.
- 390px mobile viewport.
- Tablet viewport.
- Desktop viewport.

Check:
- Horizontal overflow.
- Chart clipping.
- Text wrapping.
- Navigation.
- Card spacing.
- Timeline readability.
- Button accessibility.

## 5. Accessibility and performance

Check:
- Semantic HTML.
- Keyboard navigation.
- Colour contrast.
- Accessible chart descriptions.
- Image and asset loading.
- Unnecessary rerenders.
- Console errors.
- Build warnings.

## 6. Fixing issues

Fix all reproducible high-priority defects.

Do not hide errors or weaken validation simply to make tests pass.

Re-run affected tests after modifications.

## 7. Mandatory report

Create:

reports/phase-04-testing.md

Include:
- Test strategy.
- Test cases.
- Actual results.
- Financial verification.
- Responsive testing.
- Bugs discovered.
- Fixes implemented.
- Remaining limitations.
- Final quality assessment.

Clearly separate passed, failed, blocked and untested items.

## Constraints

Never fabricate screenshots, test results or device verification.

Do not claim a browser test happened unless it was actually performed.

At completion, provide a defect summary and wait for approval before Phase 05.</WritingBlock>

**Expected output:** Verified application and `reports/phase-04-testing.md`.

---

## Phase 05 — Deploy and Verify

<row align="center" gap={2}>
  <badge color="success">Phase 05</badge>
  <badge>25 minutes</badge>
</row>

**Objective:** Make the application publicly accessible.

<WritingBlock id="73106" variant="document"># PHASE 05 — GITHUB AND VERCEL DEPLOYMENT

Act as a Senior DevOps Engineer.

Read all previous phase reports.

Inspect the repository, Git status, build configuration and environment.

## 1. Production readiness

Verify:
- Production build succeeds.
- No blocking TypeScript errors.
- No missing dependencies.
- No exposed credentials.
- No local-only asset references.
- JSON dataset is included.
- Application starts correctly.

## 2. GitHub repository

Prepare the repository for public submission.

Ensure:
- Clear repository name.
- Appropriate README.
- Complete source code.
- Correct project structure.
- AI chat export directory exists.
- Phase reports are committed.
- No unnecessary generated files.
- No secrets or private information.

Preserve existing user changes.

Never force-push or overwrite unrelated work.

## 3. Vercel deployment

Deploy the application to Vercel.

Configure the correct build command and output directory.

Confirm that the deployed application:
- Loads without authentication.
- Displays the correct company.
- Loads its JSON dataset.
- Renders financial charts.
- Displays the timeline.
- Shows anomalies.
- Downloads the original JSON.

## 4. Public verification

Open the actual public URL.

Verify:
- Homepage access.
- Desktop rendering.
- Mobile rendering.
- Asset loading.
- Browser console.
- JSON download.
- No broken routes.

Do not claim deployment succeeded until the public URL is tested.

## 5. Documentation

Update the root README.md with:
- Project overview.
- Live deployment URL.
- Technology stack.
- Features.
- Architecture.
- Local setup instructions.
- Testing instructions.
- Data-quality methodology.
- Known limitations.

## 6. Mandatory report

Create:

reports/phase-05-deployment.md

Include:
- GitHub repository URL.
- Vercel deployment URL.
- Build results.
- Deployment configuration.
- Public access verification.
- Features tested in production.
- Remaining deployment issues.

Use actual URLs only.

If deployment fails, report the failure and its cause.

## Constraints

Do not expose secrets.

Do not invent deployment URLs.

Do not claim public access without checking it.

At completion, wait for approval before Phase 06.</WritingBlock>

**Expected output:** Public GitHub repository, live Vercel application and `reports/phase-05-deployment.md`.

---

## Phase 06 — Submission and Presentation

<row align="center" gap={2}>
  <badge color="success">Phase 06</badge>
  <badge>15 minutes</badge>
</row>

**Objective:** Prepare every mandatory submission item and prove your engineering understanding.

<WritingBlock id="73107" variant="document"># PHASE 06 — FINAL SUBMISSION AND INTERVIEW READINESS

Act as a Senior Engineering Reviewer and Technical Documentation Specialist.

Read all five previous reports and inspect the actual repository.

Prepare the final FileSure submission.

## 1. Repository audit

Verify:
- Complete source code.
- Public GitHub repository.
- Root README.
- Six phase reports.
- Original fictional JSON.
- Tests.
- AI chat export directory.

Check that no mandatory deliverable is missing.

## 2. AI conversation preservation

Create or verify:

ai-chats/

The directory must contain complete, unedited Markdown exports of the actual AI conversations used during the assignment.

Important:
- Never generate reconstructed transcripts.
- Never omit user messages.
- Never alter AI responses.
- Never invent share links.
- Verify exported files contain both user and assistant messages.

If exports are missing, clearly report that they must be manually exported using the requested chat-export process.

## 3. Video preparation

Prepare a demonstration checklist for a 5-minute video.

The video should cover:

1. Product overview.
2. Customer journey.
3. Financial trends.
4. Corporate timeline.
5. Anomaly detection.
6. One example of data processing.
7. Technical architecture.
8. AI collaboration and steering.
9. A real example of an AI mistake.
10. How the mistake was detected and corrected.

Do not fabricate an AI mistake.

Use a genuine example from the saved conversations or development history.

Do not generate a script for me to read. Provide short talking points so I can explain the product naturally.

## 4. Final submission checklist

Verify:
- Live URL.
- Public GitHub URL.
- AI chat share links.
- Markdown chat exports.
- Five-minute video.
- All six phase reports.
- README.
- Working JSON download.
- Public access.
- No outstanding critical defects.

## 5. Final project report

Create:

reports/phase-06-submission.md

Include:
- Project summary.
- Delivered features.
- Architecture summary.
- Financial and anomaly methodology.
- Testing evidence.
- Deployment links.
- AI collaboration summary.
- AI errors and corrections, supported by actual evidence.
- Outstanding limitations.
- Submission checklist.

## 6. Final engineering assessment

Evaluate the project against the FileSure assessment categories:

- AI steering: 35 points.
- System architecture: 20 points.
- Functionality: 20 points.
- Presentation: 15 points.
- Design: 10 points.

Give an honest estimated score with evidence and explain weaknesses.

Do not claim an official FileSure score.

## Final output

Provide:
1. Live application URL.
2. GitHub URL.
3. AI chat export status.
4. Video status.
5. Six report statuses.
6. Outstanding submission requirements.
7. Final readiness assessment.

Do not submit the application on my behalf without explicit authorization.

Never claim a deliverable exists unless you have verified it.</WritingBlock>

**Expected output:** `reports/phase-06-submission.md` and a complete submission-readiness audit.

---

# 3. Mandatory report directory

At the end, your repository should contain this documentation structure:

```text
filesure-company-story/
│
├── reports/
│   ├── phase-01-planning.md
│   ├── phase-02-data-engine.md
│   ├── phase-03-interface.md
│   ├── phase-04-testing.md
│   ├── phase-05-deployment.md
│   └── phase-06-submission.md
│
├── ai-chats/
│   ├── phase-01-planning.md
│   ├── phase-02-data-engine.md
│   ├── phase-03-interface.md
│   ├── phase-04-testing.md
│   ├── phase-05-deployment.md
│   └── phase-06-submission.md
│
├── public/
├── src/
├── tests/
├── README.md
└── package.json
```

Important distinction:

- `reports/` contains your phase-wise engineering reports.
- `ai-chats/` contains actual, unedited conversation exports.

The example chat filenames above are placeholders. Do not substitute phase reports for genuine chat transcripts.

# 4. How to manage the six phases

{@body const phases = [{name:"Phase 01 — Planning",time:"20 min"},{name:"Phase 02 — Data engine",time:"30 min"},{name:"Phase 03 — Interface",time:"60 min"},{name:"Phase 04 — Testing",time:"30 min"},{name:"Phase 05 — Deployment",time:"25 min"},{name:"Phase 06 — Submission",time:"15 min"}]}
{@body const [done,setDone] = DIL.useState([])}
<box border radius="lg" padding={3} gap={3}>
  <row align="center" justify="between">
    **Execution tracker**
    <title size="xl" color="success" tabularNums>{done.length}/6</title>
  </row>
  <box background="surface-tertiary" height="8px" radius="full" clip>
    <box background="#16A36A" height="8px" radius="full" width={`${done.length/6*100}%`}/>
  </box>
  {#each phases as p,i}
    <row align="center" gap={2}>
      <checkbox checked={done.includes(i)} onChange={v=>setDone(old=>v?[...old,i]:old.filter(x=>x!==i))}/>
      <box flex="1" gap={0}>
        **{p.name}**
        <text color="secondary" size="xs">{p.time}</text>
      </box>
      {#if done.includes(i)}
        <badge color="success">Marked done</badge>
      {:else}
        <badge>Pending</badge>
      {/if}
    </row>
  {/each}
  <caption color="secondary">This is a personal checklist, not automatic verification of implementation or reports.</caption>
</box>

# 5. My three golden rules for this assignment

**Rule 1 — Never let AI lie about completion.**

If a test wasn't run, say it wasn't run. If a deployment wasn't verified, say it wasn't verified.

**Rule 2 — Every phase must leave evidence.**

Your `report.md` files are not just documentation. They demonstrate your engineering reasoning, decisions, testing and ability to review AI-generated work.

**Rule 3 — Preserve your actual AI workflow.**

FileSure is explicitly evaluating AI steering. Your prompts, corrections, disagreements and verification matter. Don't create artificial conversations to make the workflow look impressive.

---

## My recommendation: Start with Phase 01 only.

Don't paste all six prompts into your coding agent at once. Give it the master instructions first, then Phase 01.

After Phase 01, inspect the report, correct any mistakes and proceed sequentially.

**One final thought, da:** The deliverable isn't merely a company dashboard. You're demonstrating an entire AI-assisted engineering lifecycle — requirements → architecture → implementation → verification → deployment → evidence.

That's the story you want FileSure's engineering team to see. 🚀

## You

Phase 06 (**Final Submission and Interview Readiness**) is complete and documented in phase-06-submission.md. The working tree is clean on `main` (`f40b66b`, 4 commits). Nothing has been submitted on your behalf.

### **Final Submission Status (7 Required Items)**

1. **Live application URL:** **Skipped per your instruction** (Vercel sits on a separate account). No URL exists or is claimed.
2. **GitHub URL:** **Pending push** — local repo is complete and clean (`main`), signed-in plugin is `BMugesh`, and `gh.exe` is not yet installed locally (`winget install GitHub.cli`, or create the empty repo manually and run `git remote add origin … && git push -u origin main`).
3. **AI chat export status:** Renamed `ai-chat/` → `ai-chats/`. **No unedited Markdown transcript is committed yet** — must be manually exported (raw log location is documented inside `ai-chats/README.md`). No fabricated transcripts or share links were created.
4. **Video status:** **Not yet recorded.** A 10-point, 5-minute natural talking-points checklist (anchored on the real `"2 revised filing(s)"` `undefined !== null` bug) is ready in phase-06-submission.md.
5. **Six report statuses:** All **6/6 present & committed**:     &#x20;
   - phase-01-planning.md
   - phase-02-data-engine.md
   - phase-03-interface.md
   - phase-04-testing.md
   - phase-05-deployment.md
   - phase-06-submission.md
6. **Outstanding submission requirements:**     &#x20;
   - Push `main` to a public GitHub repository.
   - Export the actual unedited Markdown conversation into `ai-chats/` (and include any real share link if applicable).
   - Record the 5-minute walkthrough video.
   - *(Optional)* Deploy to Vercel later using the preconfigured vercel.json if FileSure requires a live URL.
7. **Final readiness assessment:** Codebase, financial accuracy, tests (`41/41`), build (`0` warnings), responsive QA (`360/390/768/1440` + live `768→390` resize fix), filings.json integrity (`SHA-256` unchanged), and documentation are **submission-ready**. Informal self-estimate (not an official FileSure score): **84 / 100** (see breakdown in phase-06-submission.md).

If you install `gh.exe` or share your GitHub repo URL, I can push `main` immediately — otherwise you're all set to export the chat, record the video, and submit!

## ChatGPT

Daaa, that's a solid milestone. The important part is that **the actual product is complete; only the external submission steps remain.** Don't confuse those two.

Here's my recommended final sequence:

### Final 3 things to finish

<box border radius="lg" gap={3} padding={3}>
  <row align="center">
    <badge color="success">Complete</badge>
    **Application and engineering work**
  </row>
  - 6 phase reports committed.
  - 41/41 tests passing.
  - Build clean.
  - Responsive QA completed.
  - Original dataset integrity verified.

  <divider color="subtle"/>
  <row align="center">
    <badge color="warning">Pending</badge>
    **1. Publish GitHub repository**
  </row>
  Create a public repository and push the existing `main` branch.

  ```bash
  git remote add origin https://github.com/BMugesh/REPOSITORY.git
  git push -u origin main
  ```

  Replace `REPOSITORY` with the actual repository name.

  <divider color="subtle"/>
  <row align="center">
    <badge color="warning">Pending</badge>
    **2. Export genuine AI conversations**
  </row>
  Put the complete, unedited Markdown conversation exports inside `ai-chats/`. Don't reconstruct or shorten them.

  <divider color="subtle"/>
  <row align="center">
    <badge color="warning">Pending</badge>
    **3. Record the demo**
  </row>
  Record a natural five-minute walkthrough. Explain the actual bug you encountered, how you identified it, and how you fixed it.
</box>

### My recommendation

Don't spend more time polishing features now. Your priority should be **GitHub publication → AI chat export → demo recording → final submission verification.**

One important distinction: the 84/100 is an internal estimate, not a prediction of FileSure's actual evaluation.

And remember: a technically excellent project that isn't submitted is still an incomplete application. Let's get it across the finish line. 🚀

**Send me the GitHub repository URL once you've created it, and I'll help you verify the public repository and submission contents.**