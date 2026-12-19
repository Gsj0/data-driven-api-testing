# Run summary

Generated from the last Newman run: 10 rows of data, 100 assertions, 0 failed.

| Case | Scenario | Expected | Actual | Outcome | Finding |
| --- | --- | --- | --- | --- | --- |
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

Rows where the API did not do what the row asked for: 8 of 10.

Response times in this run: 321 ms, 82 ms, 83 ms, 80 ms, 81 ms, 81 ms, 81 ms, 81 ms, 83 ms, 81 ms, 80 ms, 81 ms, 80 ms, 80 ms, 82 ms, 81 ms, 82 ms, 81 ms, 81 ms, 81 ms.
