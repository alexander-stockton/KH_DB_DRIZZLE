# How each file contributes

In this project, you will design, implement, populate, and visualize a RDBMS.

The goal of this project is to design, implement, populate, and visualize a RDBMS.

The technology stack for this project is:

- Drizzle ORM. This is how the Kingdom Hearts schema becomes a database. `src/db/schema.ts` defines the tables, checks, unique constraints, and indexes, and Drizzle Kit writes the migration in `drizzle/`.
- Node.js. This is the program itself. `npm run kh` starts `src/cli.ts`, which reads commands, runs SQL, and prints ASCII tables.
- PostgreSQL. This is the database. The app uses PGlite, which is PostgreSQL embedded in the process and stored under `data/kh`, so there is no separate server.

This project builds and queries a Kingdom Hearts relational database from the terminal. Run `npm install` once, then `npm run setup` to create the schema and load Kingdom Hearts wiki data into the embedded PostgreSQL database in `data/kh`. Run `npm run kh` to open a prompt where you can count rows, read tables, run `SELECT`, `INSERT`, `UPDATE`, and `DELETE`, open the party-loadout view, call the shop-price procedure, and create or change voice actors. Type `help` to print every command, Shift+Enter to continue a SQL statement onto the next line, and `quit` or `exit` to close the program. Results are printed as ASCII tables.

## Design

These files are the design of the database, taken from the drawio diagram and the attribute list.

- `DB final proj.drawio` is the entity-relationship diagram. Every table and foreign key in the database comes from its swimlanes and edges.
- `Class Attribute Descriptions.txt` records the columns, keys, and coded values for each table.
- `src/db/schema.ts` turns that design into Drizzle tables, including `CHECK` constraints, `UNIQUE` constraints, and the indexes on `Item.name` and `Enemy.boss`.
- `drizzle.config.ts` points Drizzle Kit at that schema so the design can be generated as SQL.
- `drizzle/0000_overjoyed_darkstar.sql` is the SQL form of the design.
- `drizzle/meta/_journal.json` and `drizzle/meta/0000_snapshot.json` remember which design was generated.
- `src/db/extras.sql` finishes the design with the `Stats_Profile` to `Character` foreign key, the `party_loadout` view, and the `set_item_shop_price` procedure.
- `presentation/database.md` draws that design as an ASCII diagram.

## Implement

These files are the running program.

- `package.json` defines `npm run setup`, `npm run kh`, and `npm run generate`.
- `package-lock.json` locks the versions of Drizzle, PGlite, and the other packages.
- `node_modules/` contains those packages after `npm install`.
- `tsconfig.json` configures TypeScript for the source files.
- `src/db/client.ts` opens PostgreSQL and connects Drizzle to it.
- `src/db/tables.ts` gives the CLI a single list of real table names.
- `src/db/sql.ts` accepts row queries and refuses `CREATE`, `DROP`, `ALTER`, and new procedures.
- `src/db/queries.ts` implements the multi-join query, the view read, and the procedure call.
- `src/db/crud.ts` implements create, read, update, and delete for voice actors.
- `src/db/details.ts` implements the `details` command.
- `src/cli.ts` is the terminal interface that wires those operations together.
- `src/setup.ts` is the one-shot rebuild used by `npm run setup`.
- `help.txt` documents every command the program accepts.
- `.gitignore` keeps generated database files and installed packages out of the source tree.

## Populate

These files load Kingdom Hearts data into the tables.

- `src/db/wikiText.ts` downloads wiki pages and parses their tables.
- `src/db/catalog.ts` builds rows for the gameplay tables from the first Kingdom Hearts game.
- `src/db/wiki.ts` builds the script rows from the script page.
- `src/db/seed.ts` inserts those rows in an order the foreign keys allow.
- `src/setup.ts` runs that load and stops if the total is under 2000 rows.
- `data/kh/` stores the populated database on disk.

## Visualize

These files show the database and the project.

- `src/db/ascii.ts` renders rows as ASCII tables when a command or query returns data.
- `src/cli.ts` prints those tables, row counts, and the help text at the prompt.
- `presentation/database.md` shows the tables and relationships.
- `presentation/folders.md` shows the file and folder tree.
- `presentation/purpose.md` says what each path is for.
- `presentation/goals.md` is this file.
- `plan` is the checklist the four presentation files complete.

## Each path

- `presentation/` holds the four visualizations required by the plan.
- `presentation/database.md` visualizes the relational design.
- `presentation/folders.md` visualizes the project layout.
- `presentation/purpose.md` visualizes the role of every path.
- `presentation/goals.md` ties every path to the project goals.
- `src/` holds the implementation.
- `src/cli.ts` implements the terminal and visualizes query results.
- `src/setup.ts` implements the rebuild and starts the population step.
- `src/db/` holds the schema, queries, and import code.
- `src/db/schema.ts` implements the design in Drizzle.
- `src/db/extras.sql` implements the view and the stored procedure.
- `src/db/client.ts` implements the PostgreSQL connection.
- `src/db/tables.ts` implements table lookup for commands and SQL.
- `src/db/seed.ts` implements the population writes.
- `src/db/catalog.ts` implements the wiki-to-row population for gameplay tables.
- `src/db/wiki.ts` implements the script population.
- `src/db/wikiText.ts` implements the wiki download used by population.
- `src/db/queries.ts` implements the join, the view, and the procedure.
- `src/db/crud.ts` implements voice-actor CRUD.
- `src/db/sql.ts` implements safe row SQL for the terminal.
- `src/db/details.ts` implements table documentation from the attribute file.
- `src/db/ascii.ts` implements the ASCII visualization of rows.
- `drizzle/` holds the generated implementation of the schema.
- `drizzle/0000_overjoyed_darkstar.sql` is the design applied to PostgreSQL.
- `drizzle/meta/` records that migration.
- `data/` is the on-disk home of the populated database.
- `data/kh/` is the PostgreSQL data directory created by the seed.
- `node_modules/` supplies Drizzle, PGlite, and the other libraries the implementation imports.
- `Class Attribute Descriptions.txt` is the column-level design the schema and the `details` command share.
- `DB final proj.drawio` is the diagram the design was taken from.
- `help.txt` tells a user how to use the implemented terminal.
- `plan` states the design, population, implementation, and visualization work.
- `package.json` implements the commands that build and run the project.
- `package-lock.json` keeps that implementation reproducible.
- `drizzle.config.ts` connects the Drizzle design to the `drizzle/` output.
- `tsconfig.json` lets the Node.js program compile the TypeScript implementation.
- `.gitignore` separates source from the populated `data/` directory and installed packages.
