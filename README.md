# env-example-drift

[![npm version](https://img.shields.io/npm/v/env-example-drift.svg)](https://www.npmjs.com/package/env-example-drift)
[![npm downloads](https://img.shields.io/npm/dm/env-example-drift.svg)](https://www.npmjs.com/package/env-example-drift)
[![CI](https://github.com/vjymisal0/env-example-drift/actions/workflows/ci.yml/badge.svg)](https://github.com/vjymisal0/env-example-drift/actions/workflows/ci.yml)
[![License: MIT](https://img.shields.io/badge/License-MIT-blue.svg)](LICENSE)

Check that `.env` and `.env.example` contain the same variable names.

[Website](https://env-example-drift.vijaymisal.tech): try it in your browser, and read the full documentation.

It is intentionally small: values are ignored, only keys are compared. This makes it useful in CI without leaking secrets.

## Usage

```sh
npx env-example-drift
```

Custom file names:

```sh
npx env-example-drift --example .env.sample --env .env.local
```

## Example

`.env.example`:

```sh
DATABASE_URL=
PORT=3000
```

`.env`:

```sh
DATABASE_URL=postgres://localhost/app
```

Output:

```text
Missing in .env: PORT
```

## Why

Teams often update `.env` locally and forget to update `.env.example`, or add a required example key that is missing locally. This tiny check catches that drift before onboarding or deploys break.

## CLI

The `env-example-drift` CLI compares variable names in `.env` and `.env.example` and exits non-zero when they differ.

```sh
npx env-example-drift --example .env.example --env .env
```

## Limitations

- Values are not compared, and never printed. Names are printed.
- Names are read the way [dotenv](https://github.com/motdotla/dotenv) reads them, including `export NAME=`, `NAME: value`, and quoted values of several lines. The `=` must be on the same line as the name.
- A value of several lines must be in quotes. Without them, a line in it that looks like `NAME=` counts as a name, and is printed.
- Files must be UTF-8.
- Never commit real secrets.

## License

MIT

## Support

[Sponsor this project on GitHub](https://github.com/sponsors/vjymisal0) or [buy me a coffee](https://buymeacoffee.com/vjymisal0).
