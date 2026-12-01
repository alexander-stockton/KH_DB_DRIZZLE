# Folder structure

```
db_final_proj/
|
+-- presentation/
|   +-- database.md
|   +-- folders.md
|   +-- purpose.md
|   +-- goals.md
|
+-- src/
|   +-- cli.ts
|   +-- setup.ts
|   |
|   +-- db/
|       +-- schema.ts
|       +-- extras.sql
|       +-- client.ts
|       +-- tables.ts
|       +-- seed.ts
|       +-- catalog.ts
|       +-- wiki.ts
|       +-- wikiText.ts
|       +-- queries.ts
|       +-- crud.ts
|       +-- sql.ts
|       +-- details.ts
|       +-- ascii.ts
|
+-- drizzle/
|   +-- 0000_overjoyed_darkstar.sql
|   |
|   +-- meta/
|       +-- _journal.json
|       +-- 0000_snapshot.json
|
+-- data/
|   +-- kh/
|
+-- node_modules/
|
+-- Class Attribute Descriptions.txt
+-- DB final proj.drawio
+-- help.txt
+-- plan
+-- package.json
+-- package-lock.json
+-- drizzle.config.ts
+-- tsconfig.json
+-- .gitignore
```

`data/kh/` is the embedded PostgreSQL data directory. `node_modules/` holds installed packages. Both are omitted from the tree above their first level, and both are listed in `.gitignore`.
