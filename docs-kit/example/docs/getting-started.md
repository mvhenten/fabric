# Getting started

Kettle needs a queue directory and one worker. [Install](../README.md#install) it first.

## Start the queue

```sh
kettle serve --queue ./queue
```

The diagram shows how a job moves through Kettle.

![A job moves from the queue to a worker and back on a retry](images/job-flow.svg)

## First job

```sh
kettle push send-invoice --payload '{"id": 42}'
```

A worker picks the job up within a second. When the job fails, Kettle retries it as [Retries](configuration.md#retries) describes. When a job never starts, read [Troubleshooting][trouble].

[trouble]: troubleshooting.md
