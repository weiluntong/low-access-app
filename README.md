# LOW Access - Frontend

Cross-platform authentication UI for League of Winners Access control.

## Overview

This monorepo contains the LOW Access frontend built with:

- **Tauri** - Desktop application
- **Expo** - Web support
- **Tamagui** - Cross-platform UI framework
- **TypeScript** - Type-safe development

## Project Structure

```
frontend/
├── apps/
│   ├── expo/          # Expo web app
│   └── tauri/         # Tauri desktop app
└── packages/
    ├── app/           # Shared application logic
    ├── ui/            # UI components (@low-access/ui)
    └── config/        # Configuration (@low-access/config)
```

## Getting Started

### Prerequisites

The web targets need only Node. The desktop targets compile Rust and link against the platform's native webview, so they need a system toolchain that `yarn install` cannot provide.

**Web only** (`yarn dev:web`, `yarn build:web`)

- Node 22 (see `engines`)
- Yarn 4.5.0 — provided by corepack, no install needed

**Desktop as well** (`yarn dev:desktop`, `yarn build:desktop`)

- Rust toolchain (`rustc`, `cargo`)
- **Linux** — `libwebkit2gtk-4.1-dev`, `libgtk-3-dev`, `librsvg2-dev`, `patchelf`, `libayatana-appindicator3-dev`
- **macOS** — Xcode Command Line Tools (`xcode-select --install`)
- **Windows** — Visual Studio Build Tools; Rust targets `x86_64-pc-windows-msvc` and needs the MSVC linker. WebView2 ships with Windows 11.

Install dependencies:

```bash
yarn install
```

### Build and Run

Run development server:

```bash
yarn run dev:desktop    # Tauri desktop app
yarn run dev:web        # Expo web app
```

Build for production:

```bash
yarn run build:desktop    # Tauri desktop build
yarn run build:web        # Expo web build
```

### Package Names

- `@low-access/ui` - UI component library
- `@low-access/config` - Shared configuration
- `app` - Application logic and features

## Architecture

Features are organized by functionality, not by layer:

```
packages/app/features/
└── home/
    ├── hooks/
    ├── utils/
    └── screen.tsx
```

## Development

### Branching

`master` is release-only. Work happens on `dev`; branch features off `dev`.

Rebase feature branches onto `dev` rather than merging `dev` into them — commits stay intact and history stays linear, with no merge commits. Feature branches are personal, so force-pushing them (`--force-with-lease`) is expected. `dev` into `master` should fast-forward.

### Checks

CI runs on every branch except `master` and will reject unformatted code, type errors, lint errors, or a bundle that fails to build. `yarn check` runs the same checks locally; `yarn fix` repairs what it can.

Type checking is not part of the build. Metro and Babel strip types without checking them, so `tsc --noEmit` is the only thing that verifies them — which is why CI runs it as a separate step rather than relying on the build to fail.

### Writing tests

There is no coverage target. Coverage counts lines that ran, not behaviour that is guaranteed. Aim for tests that would catch a mistake instead.

**Test the logic, not the values.**

If the output is _derived_ from the input, the derivation can be wrong, so assert it. `checkBackendHealthRaw` turning an ok response into `true` is derivation, because it could be inverted.

If the output is a _value someone chose_ (eg. a colour, a label, a duration), the code cannot be wrong about it, only out of date. Asserting those turns every design change into a test failure that tells you nothing.

Where a function does both, like a lookup mapping a status to a message, assert the mapping. You will end up coupled to the value, because it is the only handle the mapping exposes.
