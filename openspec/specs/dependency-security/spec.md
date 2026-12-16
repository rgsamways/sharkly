# dependency-security Specification

## Purpose

Keeps the live site on a patched framework release, explains any known security findings that remain, and makes sure an upgrade does not change how the site behaves.

## Requirements

### Requirement: The site runs a patched framework release

The system SHALL be built and deployed on a Next.js release that has no published high or critical security advisory open against it at the time the change is merged, and SHALL NOT print a known-vulnerability notice from the framework's development or build commands.

#### Scenario: Checking the framework before a release

- **WHEN** the dependency audit is run on the production dependencies before merging an upgrade
- **THEN** it reports no high or critical finding for `next`, and the build output carries no known-vulnerability notice for the installed version

### Requirement: Remaining audit findings are explained

The system SHALL record, in the change's notes, every finding that `pnpm audit` still reports after an upgrade, saying for each one whether it is a developer-tool-only path, what blocks a fix, and when it will be looked at again.

#### Scenario: A finding that cannot be fixed yet

- **WHEN** an audit finding remains because no patched version exists or a fix would break the build
- **THEN** the notes name the package, the path it arrives through, and why it is left, and the pull request says so

### Requirement: The site behaves the same after an upgrade

The system SHALL keep its public pages, sign-in, voting, sharks list, profile maps, facts, quiz and credits working the same after a framework upgrade, checked by the existing automated checks and a short manual pass on the main pages.

#### Scenario: Main pages after the upgrade

- **WHEN** the upgraded site is run locally against the local database
- **THEN** the home page, the sharks list, the great white shark profile with its journeys map, the facts page, the quiz, the vote page, the credits page and the sign-in page all load without errors, and the build, typecheck, lint and tests pass
