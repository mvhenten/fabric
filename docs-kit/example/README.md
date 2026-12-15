# Kettle

Kettle runs background jobs from a queue on disk. One binary holds the queue, the workers and the scheduler.

## Install

```sh
curl -fsSL https://kettle.example/install.sh | sh
kettle --version
```

## Docs

- [Configuration](docs/configuration.md): the settings file, workers and retries.
- [Getting started](docs/getting-started.md#first-job): queue and run a first job.

The [example settings file](kettle.example.toml) lists every setting with its default. Kettle is released under the [MIT licence](LICENSE).
