# University of Botswana Law Society (UBLS) website

A responsive UBLS website built with React, Vite, Three.js, Spring Boot and MySQL. The design uses a dark navy and gold palette, a fixed liquid-glass sidebar and an animated 3D Lady Justice scene.

## Project structure
- `frontend/` — React + Vite website and Three.js visualisation
- `backend/` — Spring Boot REST API for contact messages
- `database/schema.sql` — MySQL database and inquiries table

## Requirements
- Node.js 20+ and npm
- Java 17+ and Maven 3.9+
- MySQL 8+

## Database
Run `mysql -u root -p < database/schema.sql`. The script creates the `ubls` database.

## Backend
From `backend/`, run `mvn spring-boot:run`. Configure `DB_URL`, `DB_USERNAME`, `DB_PASSWORD`, and `FRONTEND_ORIGIN` as environment variables if needed. The API runs on `http://localhost:8080`; contact messages are submitted to `POST /api/inquiries`.

## Frontend
From `frontend/`, run `npm install` then `npm run dev`. Open the Vite URL, normally `http://localhost:5173`. Set `VITE_API_URL` if the API is hosted elsewhere.

## Notes before publishing
The event, gallery and resource panels currently contain illustrative placeholders. Replace them with verified UBLS information, approved photographs, current executive committee details, confirmed membership instructions and official contact/social links. Add authentication and a protected administration interface before building any private member-management features.
