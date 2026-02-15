default:
  just --list

lint:
  bun biome check --write

stylelint:
  bun stylelint --fix "src/**/*.scss"

markdownlint:
  bun markdownlint --disable MD013 --fix "**/*.md"

typecheck:
  bun tsgo --noEmit

check: typecheck lint stylelint markdownlint

build:
  bun ./scripts/build.ts

dev:
  bun ./scripts/dev.ts

debug:
  bun ./scripts/dev.ts --debug

release: check
  bun ./scripts/release.ts

ci: build
  bun ./scripts/generate-ci-artefacts.ts

