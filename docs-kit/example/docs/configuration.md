# Configuration

Kettle reads `kettle.toml` from the working directory. The [example settings file](../kettle.example.toml) lists every setting.

## Workers

`workers.count` sets how many jobs run at once. It defaults to the number of CPU cores.

## Retries

`retries.attempts` sets how often Kettle runs a failed job again, and `retries.backoff` sets the wait before the first retry. Each later wait doubles.

A link inside a code block stays as written:

```md
[Getting started](getting-started.md)
```
