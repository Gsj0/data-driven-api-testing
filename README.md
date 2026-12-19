# Data-driven API testing with Postman and Newman

One request, ten rows of data. The same booking request runs ten times, each row a different kind of input, and the run tells you which rows the API handled the way the row asked and which it did not.

The point of data-driven testing is that the test logic is written once and the data carries the cases. Adding a case means adding a row, not writing a new test.

## What it covers

- A Postman collection whose request body is built per row by a pre-request script, so a row can also omit a field entirely rather than send it empty.
- A CSV data file of ten booking scenarios: a valid booking, a missing required field, an empty lastname, a negative price, a non-numeric price, checkout before checkin, a date in DD-MM-YYYY, a 200-character firstname, Arabic names and non-Latin text, and a string where a boolean belongs.
- Per-row assertions that the API genuinely keeps: it answers in under five seconds, an accepted booking comes back with an id, the names, price and dates it echoes are the ones that were sent, and a booking that was created can be read back by id.
- A summary script that compares each row's actual status with the status the row asked for, and writes the gaps to `results/summary.md`.

## Environment

All requests go to [Restful Booker](https://restful-booker.herokuapp.com/), the practice API published by Automation in Testing for exactly this kind of work. Its documentation is at [restful-booker.herokuapp.com/apidoc](https://restful-booker.herokuapp.com/apidoc/index.html) and its source at [mwinteringham/restful-booker](https://github.com/mwinteringham/restful-booker). Nothing here touches a production service: this is a sandbox built to be written to, with its own documented reset endpoint.

Because it is a shared practice API, bookings from other people exist in it and the ids are not stable between runs. Nothing in the suite depends on a specific id.

## How to run it

```bash
npm install
npm test        # newman runs the collection against every row of data/bookings.csv
npm run summary # turns the JSON report into results/summary.md
```

The run needs network access to `restful-booker.herokuapp.com`. If the practice API is down, every row fails on connection rather than on an assertion.

## What the last run found

Ten rows, 20 requests, 100 assertions, 0 failed, 2.2 seconds. The assertions pass because they check what the API really does; the table below is where the difference between what it does and what it should do is written down.

| DD-01 | valid booking | 200 | 200 | as expected | - |
| DD-02 | firstname omitted | 400 | 500 | crash | Missing required field returns 500 instead of a validation error |
| DD-03 | empty lastname | 400 | 200 | accepted anyway | Empty lastname is accepted and stored |
| DD-04 | negative price | 400 | 200 | accepted anyway | Negative totalprice is accepted and stored |
| DD-05 | price is not a number | 400 | 500 | crash | A non-numeric price reaches the API as null and the answer is 500 |
| DD-06 | checkout before checkin | 400 | 200 | accepted anyway | Checkout earlier than checkin is accepted |
| DD-07 | date in DD-MM-YYYY | 400 | 200 | accepted anyway | Unparseable date is stored as the string 0NaN-aN-aN |
| DD-08 | firstname 200 characters | 400 | 200 | accepted anyway | No length limit on firstname |
| DD-09 | arabic names | 200 | 200 | as expected | - |
| DD-10 | depositpaid is a string | 400 | 200 | accepted anyway | String yes is coerced to boolean true |

Eight of ten rows did not do what the row asked for. Two of them are crashes: a missing `firstname` and a null `totalprice` both come back as 500 with no message, which is the API failing rather than refusing. The rest are accepted bookings that should have been refused, and three of those are worse than a missing check:

- a non-numeric price is stored as `null`, so the booking exists with no price at all;
- a date in DD-MM-YYYY is accepted and stored as the literal string `0NaN-aN-aN`;
- `"depositpaid": "yes"` is coerced to `true`, so a client sending the wrong type gets a booking that looks correct.

Arabic names and additional needs round-trip correctly, which is the one input class that behaves.

## What this does not cover

- No authentication flows. Restful Booker's token endpoint and the update and delete endpoints are not exercised here; this collection only creates and reads.
- No load, no concurrency, no rate limits.
- No persistence guarantee beyond reading the booking back immediately in the same run.

## Links

- X post: https://x.com/usifZcs/status/2134215714424991994
- Bluesky: https://bsky.app/profile/usifz.bsky.social/post/3n4zlijfoys25
- Write-up: https://dev.to/usifz/ten-rows-of-data-two-server-errors-what-a-data-driven-api-suite-found-2f5k
- Repository: https://github.com/Gsj0/data-driven-api-testing
- Tags: #QA #APITesting #Postman #DataDrivenTesting
