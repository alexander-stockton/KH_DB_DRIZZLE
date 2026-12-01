# Purpose of each file and folder

## presentation/

Holds the write-ups for this project: the database diagram, the folder diagram, this purpose list, and the explanation of how the files meet the project goals.

- `database.md` draws the tables and foreign keys from `DB final proj.drawio`.
- `folders.md` draws the project tree.
- `purpose.md` states what each path is for.
- `goals.md` states how each path supports designing, implementing, populating, and visualizing the database.

## src/

Application code. Everything the terminal runs lives here.

- `cli.ts` is the interactive program started by `npm run kh`. It reads commands and SQL, runs them, and prints ASCII tables.
- `setup.ts` drops the old schema, applies the migration and `extras.sql`, loads the wiki data, and checks that the database has at least 2000 rows.

### src/db/

Database code: the schema, the connection, the seed, and the queries.

- `schema.ts` defines the 47 tables, their checks, unique constraints, and indexes in Drizzle.
- `extras.sql` adds the foreign key from `Stats_Profile` back to `Character`, creates the `party_loadout` view, and creates the `set_item_shop_price` procedure.
- `client.ts` opens the embedded PostgreSQL database in `data/kh` and hands it to Drizzle.
- `tables.ts` lists the table names and resolves a typed name to the real mixed-case table.
- `seed.ts` inserts the parsed Kingdom Hearts rows in foreign-key order, then imports the script.
- `catalog.ts` reads the Kingdom Hearts wiki pages for items, accessories, weapons, enemies, characters, worlds, synthesis, gummi parts, the journal, and walkthroughs, and turns them into rows.
- `wiki.ts` reads the Kingdom Hearts script page and loads dialogue into `Script_Section` and `Section_Content`.
- `wikiText.ts` fetches wiki pages and turns wiki markup into plain text and tables.
- `queries.ts` runs the multi-join enemy-drop query, reads the `party_loadout` view, and calls `set_item_shop_price`.
- `crud.ts` lists, creates, updates, and deletes voice actors.
- `sql.ts` parses one `SELECT`, `INSERT`, `UPDATE`, or `DELETE` and rewrites table names to the real quoted names.
- `details.ts` reads `Class Attribute Descriptions.txt` for the `details` command.
- `ascii.ts` prints query results as ASCII tables. Binary values are shown as `[...]`.

## drizzle/

The generated PostgreSQL migration.

- `0000_overjoyed_darkstar.sql` is the `CREATE TABLE` script `setup.ts` runs.
- `meta/_journal.json` records that migration for Drizzle Kit.
- `meta/0000_snapshot.json` is the schema snapshot that matches the migration.

## data/

Created on the first seed. It is not source code.

- `data/kh/` is the embedded PostgreSQL data directory. The seeded Kingdom Hearts rows live here.

## node_modules/

Packages installed by `npm install`, including Drizzle ORM, Drizzle Kit, PGlite, the SQL parser, and the TypeScript runner. This folder is not source code.

## Project root

- `Class Attribute Descriptions.txt` is the written column list for every table. The `details` command prints from this file.
- `DB final proj.drawio` is the entity-relationship diagram the schema was built from.
- `help.txt` is the command reference printed by `help`.
- `plan` is the assignment checklist for the schema, the seed, the CLI, and these presentation files.
- `package.json` names the project and the scripts `setup`, `kh`, and `generate`.
- `package-lock.json` pins the installed package versions.
- `drizzle.config.ts` tells Drizzle Kit to read `src/db/schema.ts` and write SQL into `drizzle/`.
- `tsconfig.json` sets the TypeScript compiler options for the project.
- `.gitignore` keeps `node_modules/`, `data/`, and `dist/` out of git.
