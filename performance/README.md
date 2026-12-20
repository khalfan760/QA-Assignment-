# Restful-Booker Performance Test (JMeter)

A small, parameterized JMeter performance test framework for the public practice API [Restful-Booker](https://restful-booker.herokuapp.com/apidoc/index.html). It runs from the command line and produces the JMeter HTML dashboard report.

> The load is intentionally small (10 users) because the target is a shared public demo API.

## Tech stack and why

| Choice | Reason |
|---|---|
| **Apache JMeter 5.6.3** | Industry-standard, free, runs in non-GUI mode from the command line, and generates an HTML dashboard report. |
| **Restful-Booker API** | A public API made for testing practice, with a realistic flow: token authentication and create / read / update / delete. |
| **Properties file + `-J` overrides** | No values are hard-coded in the test plan; load, target, SLA and credentials are changed without editing the `.jmx`. |
| **CSV test data** | Each iteration sends a different booking, like real users would. |
| **Run scripts** | One command (`run-test.bat` on Windows, `run-test.sh` on Mac/Linux/CI) runs the test and creates a timestamped report. |
| **GitHub Actions (manual trigger)** | The test can be run in the cloud on demand; it is not triggered on every push to avoid loading the public API unnecessarily. |

## Project structure

```
performance/
├── test-plans/
│   └── restful-booker.jmx     # The JMeter test plan
├── test-data/
│   └── bookings.csv           # 10 bookings (names, price, dates, needs)
├── config/
│   └── test.properties        # All settings: target, load, SLA, credentials, report
├── run-test.bat               # Windows: run test + build HTML report
├── run-test.sh                # Mac/Linux/CI: same
└── results/                   # Created per run (not committed)
    └── <timestamp>/
        ├── results.jtl        # Raw results
        ├── jmeter.log
        └── html-report/index.html
```

## User journey (one iteration)

| # | Request | Checks (assertions) | Data passed on |
|---|---|---|---|
| 01 | `GET /ping`: health check | Status 201, response time < SLA | |
| 02 | `POST /auth`: create token | Status 200, `token` present, response time < SLA | `token` |
| 03 | `POST /booking`: create booking (data from CSV) | Status 200, `bookingid` present, first/last name saved, response time < SLA | `bookingid` |
| 04 | `GET /booking/{id}`: read booking | Status 200, first name and check-in date match, response time < SLA | |
| 05 | `PUT /booking/{id}`: update booking (token cookie) | Status 200, last name updated, response time < SLA | |
| 06 | `DELETE /booking/{id}`: delete booking (token cookie) | Status 201, response time < SLA | |

Expected status codes are taken from the API documentation. Steps 04–06 run only if a token and booking id were obtained (If Controller), so one failure does not cause a chain of misleading errors.

## Test plan design

- **Thread Group**: users, ramp-up and duration come from properties; each user repeats the journey until the duration ends.
- **HTTP Request Defaults**: protocol, host and port in one place; connect timeout 10 s, response timeout 30 s.
- **HTTP Header Manager**: `Content-Type` and `Accept: application/json` for all requests; a separate header manager adds the `Cookie: token=...` on PUT and DELETE.
- **CSV Data Set Config**: reads `bookings.csv` (column names from the first line), shared by all users, recycled at the end of the file.
- **JSON Extractors**: pick up `token` and `bookingid` from responses (correlation). If not found, they are set to `NOT_FOUND`.
- **Assertions**: Response Assertion (status code), JSON Assertion (response content), Duration Assertion (response time SLA).
- **Uniform Random Timer**: think time between requests (1–2 s by default).
- **No listeners during the run**: results are written to a `.jtl` file and the report is built from it, which is the recommended practice for load tests. A disabled *View Results Tree* is included for debugging in the GUI only.

## Default load profile

| Setting | Property | Default |
|---|---|---|
| Users | `threads` | 10 |
| Ramp-up | `rampup` | 20 s |
| Duration | `duration` | 120 s |
| Think time | `think_time_ms` + random `think_time_random_ms` | 1000 ms + 0–1000 ms |
| Response time SLA | `sla_ms` | 2000 ms |

## Setup (Windows)

1. **Install Java** (JMeter 5.6.3 needs Java 8 or newer; Java 17 or 21 LTS recommended):
   download the Windows `.msi` from <https://adoptium.net/> and install it, ticking **Set JAVA_HOME variable** if offered.
   Check in a new terminal: `java -version`
2. **Download JMeter**: go to <https://jmeter.apache.org/download_jmeter.cgi> and download `apache-jmeter-5.6.3.zip` under *Binaries*.
3. **Unzip** it to a folder without spaces, for example `C:\apache-jmeter-5.6.3`.
4. **Tell the script where JMeter is** (once, in Command Prompt):
   ```
   setx JMETER_HOME "C:\apache-jmeter-5.6.3"
   ```
   Close and reopen the terminal (or VS Code) after this.

## Running the test

From the `performance` folder:

```
run-test.bat
```

Override any setting with `-J`:

```
run-test.bat -Jthreads=5 -Jduration=60
run-test.bat -Jsla_ms=1500
```

On Mac/Linux: `./run-test.sh` (same options).

The HTML report opens automatically at the end. Each run gets its own folder in `results/`.

**Open the plan in the JMeter GUI** (to view or edit only, not to run load):
`%JMETER_HOME%\bin\jmeter.bat -t test-plans\restful-booker.jmx -q config\test.properties`

**In GitHub Actions**: *Actions → Performance Tests (JMeter) → Run workflow*, then download the `jmeter-report` artifact.

## Reports

The HTML dashboard (`results/<timestamp>/html-report/index.html`) includes:
- **Statistics table**: samples, errors %, average / median / 90th / 95th / 99th percentile response times, throughput per request.
- **APDEX**: satisfied under 1 s, tolerated under 2 s.
- **Errors**: which assertion failed and how often.
- **Graphs over time**: response times, throughput, active users (5-second points).

## Results summary

> Fill this in after your run (values from the HTML report's Statistics table).

Run date: ____ · Users: 10 · Ramp-up: 20 s · Duration: 120 s

| Request | Samples | Error % | Avg (ms) | 90th pct (ms) | 95th pct (ms) | Throughput (/s) |
|---|---|---|---|---|---|---|
| 01 Health check | | | | | | |
| 02 Create token | | | | | | |
| 03 Create booking | | | | | | |
| 04 Get booking | | | | | | |
| 05 Update booking | | | | | | |
| 06 Delete booking | | | | | | |
| **Total** | | | | | | |

**Observations:**
- _e.g. Were all requests under the 2 s SLA? Which request was slowest? Any errors, and which assertion failed?_

## Assumptions

- Expected status codes, request bodies and headers follow the public API documentation.
- The API is a shared demo service; results depend on its current load and are not a measure of a production system.
- Credentials `admin / password123` are the public demo credentials from the API documentation.
