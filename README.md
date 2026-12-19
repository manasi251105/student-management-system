
# Student Management System

A CRUD-based Student Management System built using **Node.js, Express.js, EJS and SQLite**.

## Features

- Add, view, update and delete student records
- Search students by name or email
- Dashboard with summary cards
- Success and error notifications
- Delete confirmation popup
- Responsive pink and purple dashboard
- RESTful API endpoints
- Client-side and server-side validation

## Technologies Used

- **Frontend:** HTML, CSS, JavaScript, EJS
- **Backend:** Node.js, Express.js
- **Database:** SQLite
- **Database Library:** better-sqlite3
- **Module System:** CommonJS

## Installation and Setup

### Prerequisites

- Node.js (LTS version)
- npm
- Visual Studio Code

### Run the Project

1. Clone or download the repository.
2. Open the project folder in VS Code.
3. Open the terminal using Terminal > New Terminal.
4. Install the dependencies:

```bash
npm install
```

5. Start the server:

```bash
npm start
```

6. Open the application in your browser:

http://localhost:3000

### Development Mode

```bash
npm run dev
```

This automatically restarts the server when source files change.

### Stop the Server

Press `Ctrl + C` in the terminal.

## Database

The SQLite database file `database/students.db` is automatically created when the application starts for the first time.

## Project Structure

| Path | Purpose |
|------|---------|
| `index.js` | Server configuration, middleware and routing |
| `routes/studentRoutes.js` | Application routes |
| `controllers/studentController.js` | Business logic and validation |
| `database/db.js` | SQLite connection and table initialization |
| `views/` | EJS templates |
| `views/partials/` | Reusable EJS components |
| `public/css/style.css` | Application styling |
| `public/js/script.js` | Client-side functionality |

## API Endpoints

| Method | Endpoint | Description |
|--------|----------|-------------|
| GET | `/api/students` | Retrieve all students |
| GET | `/api/students/:id` | Retrieve a student by ID |
| POST | `/api/students` | Create a student |
| PUT | `/api/students/:id` | Update a student |
| DELETE | `/api/students/:id` | Delete a student |

## Web Routes

| Method | Route | Description |
|--------|-------|-------------|
| GET | `/` | Dashboard |
| GET | `/students` | Student list |
| GET | `/students/add` | Add student form |
| GET | `/students/:id` | Student details |
| GET | `/students/:id/edit` | Edit student form |

## Search Functionality

Search for students using their name or email address.

Example:

`/students?search=text`

## Adding a New Field

To add a new field such as city:

1. Update the database schema in `database/db.js`.
2. Update validation and SQL queries in `controllers/studentController.js`.
3. Add an input field in `views/partials/student-form.ejs`.
4. Update client-side validation in `public/js/script.js`.
5. Display the field in the student details and table views.

## Troubleshooting

### Port Already in Use

Change the port number in `index.js` or stop the process using the existing port.

### Dependency Installation Error

If `better-sqlite3` installation fails, check your Node.js version and ensure compatibility with the installed package version.

### Database Error

Check the database configuration in `database/db.js`.

## License

This project is licensed under the MIT License.
