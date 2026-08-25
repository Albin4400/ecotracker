# EcoTracker

EcoTrack is a smart waste management app with an Angular frontend and Flask + MySQL backend.

## Project Structure

Here is a high-level overview of the project structure:

- **`/backend`**: Flask API server, database connection setup, migrations, and route handlers.
  - **`/routes`**: API routing logic for pickups, products, reports, and users.
- **`/src`**: Angular frontend application containing components, styles, and logic.
  - **`/app`**: Core application components and pages (e.g., admin panel, dashboard).

## Backend setup

### Prerequisites

- Python 3.10+
- MySQL server running locally

### Install and run

```bash
cd backend
python -m venv venv
venv\Scripts\activate          # Windows
# source venv/bin/activate       # macOS/Linux
pip install -r requirements.txt
```

Create `backend/.env` (see `backend/.env.example` if present) with:

```
MYSQL_HOST=localhost
MYSQL_USER=root
MYSQL_PASSWORD=your_password
MYSQL_DB=ecotracker
SECRET_KEY=your-secret-key
```

Initialize the database (creates tables and seeds admin + products):

```bash
python init_db.py
```

Start the API server (runs on `http://localhost:5000`):

```bash
python app.py
```

Default admin after init: `admin@ecotracker.com` / `admin123`

## Frontend setup

This project was generated using [Angular CLI](https://github.com/angular/angular-cli) version 21.2.11.

## Development server

To start a local development server, run:

```bash
ng serve
```

Once the server is running, open your browser and navigate to `http://localhost:4200/`. The application will automatically reload whenever you modify any of the source files.

## Code scaffolding

Angular CLI includes powerful code scaffolding tools. To generate a new component, run:

```bash
ng generate component component-name
```

For a complete list of available schematics (such as `components`, `directives`, or `pipes`), run:

```bash
ng generate --help
```

## Building

To build the project run:

```bash
ng build
```

This will compile your project and store the build artifacts in the `dist/` directory. By default, the production build optimizes your application for performance and speed.

## Running unit tests

To execute unit tests with the [Vitest](https://vitest.dev/) test runner, use the following command:

```bash
ng test
```

## Running end-to-end tests

For end-to-end (e2e) testing, run:

```bash
ng e2e
```

Angular CLI does not come with an end-to-end testing framework by default. You can choose one that suits your needs.

## Key Features

- **Illegal Dump Report Management**: Submit and manage dump reports, with optional forwarding to the municipality.
- **Waste Pickup Scheduling**: Users can schedule and track waste pickups.
- **Product Store**: Browse and manage eco-friendly products.
- **User Authentication**: Secure authentication for general users and admins.

## Additional Resources

For more information on using the Angular CLI, including detailed command references, visit the [Angular CLI Overview and Command Reference](https://angular.dev/tools/cli) page.
