CONNECTDEMO — STEP-BY-STEP SETUP (WINDOWS)

WHAT THIS PROJECT CONTAINS
- public/index.html, styles.css, app.js: the website shown in the browser
- server.js: Node.js backend and API
- database.sql: PostgreSQL table creation script
- .env.example: database connection settings template

IMPORTANT
This project uses a separate database named website_demo. It does not change your existing SheetKraft_DB database.
Do not put your PostgreSQL password in website code or share your .env file.

PART A — INSTALL / CHECK REQUIREMENTS
1. Install Node.js LTS from https://nodejs.org/ if it is not installed.
2. Open Command Prompt and run:
   node -v
   npm -v
3. Make sure PostgreSQL is running on your PC.

PART B — CREATE THE SAMPLE DATABASE
1. Open pgAdmin.
2. Right-click Databases > Create > Database.
3. Enter website_demo and save.
4. Select website_demo, open Tools > Query Tool.
5. Open database.sql, copy its contents into Query Tool and press F5.
6. You should see the contact_messages table created.

PART C — CONFIGURE THE WEBSITE
1. Open this project folder in File Explorer.
2. Make a copy of .env.example and rename the copy to .env.
   (The final filename must be .env, not .env.txt.)
3. Open .env in Notepad.
4. Set DB_USER to your PostgreSQL login role.
5. Set DB_PASSWORD to that role's password.
6. Save the file. Do not share it.

PART D — START THE WEBSITE
1. Open Command Prompt.
2. Change directory to this project folder. Example:
   cd %USERPROFILE%\Downloads\sample-website
   Use the actual folder location where you extracted the ZIP.
3. Install packages:
   npm install
4. Start the website:
   npm start
5. Open Chrome and visit:
   http://localhost:3000

PART E — TEST THE FULL CONNECTION
1. The page should show "Server and database connected".
2. Fill in the contact form and submit it.
3. In pgAdmin, run:
   SELECT * FROM contact_messages ORDER BY id DESC;
4. Your submitted message should appear in the result.

HOW THE CONNECTION WORKS
1. Browser downloads HTML, CSS and JavaScript from the Node.js server.
2. When the form is submitted, app.js sends a POST request to /api/contact.
3. server.js receives the request and validates the fields.
4. server.js uses the pg package to connect to PostgreSQL.
5. PostgreSQL inserts the message into contact_messages.
6. The server sends a success response back to the browser.

LOCAL VS PUBLIC INTERNET
- localhost:3000 works only on your own computer.
- To let people worldwide visit, deploy the app to a hosting provider and use a hosted PostgreSQL database.
- A public domain and DNS record can point to the deployed website.
- Do not expose your home PostgreSQL port 5432 to the public internet.
- Before a real public launch, add HTTPS, rate limiting, spam protection, backups and appropriate privacy/security controls.
