# Security Policy

## Supported versions

Security fixes are applied on the `master` branch of this repository.

## Reporting a vulnerability

Please **do not** open a public GitHub issue for security problems.

Email the maintainer through the contact listed on the GitHub profile for
[harshalpy](https://github.com/harshalpy), or open a **private** security advisory on this
repository (GitHub → Security → Advisories → New draft security advisory).

Include:

- Affected repository and commit or release
- Steps to reproduce
- Impact (auth bypass, data exposure, RCE, etc.)

You should receive an acknowledgement within a few days. Please give us time to patch before
any public disclosure.

## Scope notes

- Production secrets live in the host/CI secret store, never in this repo.
- `.env` files are gitignored; only `.env.example` is committed.
- Game and account routes intentionally omit AdSense; do not weaken CSP there without review.
