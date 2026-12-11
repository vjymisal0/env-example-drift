# env-example-drift

[![npm version](https://img.shields.io/npm/v/env-example-drift.svg)](https://www.npmjs.com/package/env-example-drift)
[![npm downloads](https://img.shields.io/npm/dm/env-example-drift.svg)](https://www.npmjs.com/package/env-example-drift)
[![CI](https://github.com/vjymisal0/env-example-drift/actions/workflows/ci.yml/badge.svg)](https://github.com/vjymisal0/env-example-drift/actions/workflows/ci.yml)
[![License: MIT](https://img.shields.io/badge/License-MIT-blue.svg)](LICENSE)

Check that `.env` and `.env.example` contain the same variable names.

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

## License

MIT

## API

The `env-example-drift` CLI compares variable names in `.env` and `.env.example` and exits non-zero when they differ.

```sh
npx env-example-drift --example .env.example --env .env
```

## Limitations

Values are not compared, and dotenv files are parsed for variable names only. Never commit real secrets.

## Support

[Sponsor this project on GitHub](https://github.com/sponsors/vjymisal0) or [buy me a coffee](https://buymeacoffee.com/vjymisal0).
