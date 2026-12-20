# AI Usage and Prompts

## Tool used

- **Claude (Anthropic)**, used to help design and write the Part 2 framework code and README.

## Where AI was used

| Part | How AI helped | What I did |
|---|---|---|
| Part 2: UI automation | Proposed the project structure and the list of decisions; generated page objects, fixtures, tests, config, CI workflow and README based on my choices. | Chose the tool, language and every design decision; ran the tests locally; reviewed and understood the code. |
| Part 3: Performance | Proposed the decisions; generated the JMeter test plan, CSV data, properties file, run scripts, CI workflow and README from the public API documentation. | Chose the target API, flow, load profile and assertions; installed Java and JMeter; ran the test and wrote the results summary. |

## Prompts used (Parts 2 and 3)

1. > Suppose you have 1 year of experience in SQA automation and manual testing. I am going to share a document with you. Your first task is to read it and ask questions if any.

2. *(Shared the assignment document.)*

3. > I received this assignment from a company; they gave me 48 hours to complete it.

4. > Yes, with Part 2. Yes, Playwright with TypeScript. One thing: if you need to make a decision, do not make any decision, ask me first. You know which website you need to automate, right?

   *(Claude listed the decisions: test scope, browsers, test data/config, session reuse, reporting, CI, linting, repo structure.)*

5. > Go with your recommendations. I am on Windows and I just downloaded VS Code.

6. > [While setting up] Give me a link to download Node.js. / What if I don't want to download Node.js or anything else? / I would go with option 1. / Where? / [PowerShell "running scripts is disabled" error]

7. > The file you provided with the test cases, what is this? / How do you know these are bugs? As a tester I didn't know these are bugs.

8. > Don't [check the site's source code].

9. > Listen, I am testing as a tester where I don't know what is a known issue. I will test every user; whatever test fails should fail and whatever passes should pass. You don't need to check their code or their API response.

   *(Claude removed the known-issue tests and changed the framework so every user runs the same black-box test suite.)*

10. > Now move to Part 3.

    *(Claude listed the Part 3 decisions: target API, user journey, load profile, assertions, test data, running and reporting.)*

11. > I'll go with your recommendations, plus I don't have anything for JMeter.

<!-- Add any further prompts here as you continue. -->
