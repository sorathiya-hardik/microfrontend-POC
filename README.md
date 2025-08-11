# Microfrontend Project

A React-based microfrontend architecture demonstration with two scenarios:

## Scenarios

### Scenario 1: Shared Dependencies

- Host app and microfrontend share common dependencies
- Located in `scenario1-shared/`

### Scenario 2: Independent

- Each app manages its own dependencies independently
- Located in `scenario2-independent/`

## Quick Start

1. Setup dependencies:

   ```bash
   ./setup.sh
   ```

2. Start both applications:

   ```bash
   ./start-all.sh
   ```

## Individual App Commands

### Host App

```bash
cd scenario2-independent/host-app
npm start
```

### Microfrontend App

```bash
cd scenario2-independent/microfrontend-app
npm start
```

## Architecture

- **Host App**: Main container application (port 3000)
- **Microfrontend App**: Independent micro-application (port 3001)
- **Authentication**: Shared auth context between applications