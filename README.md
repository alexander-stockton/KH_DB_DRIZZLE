# Kingdom Hearts database

This project builds and queries a Kingdom Hearts relational database from the terminal. The database is embedded Postgres (PGlite). Its files live in `data/kh`, which is created the first time you seed. The database runs inside the program.

Run every command from the project folder:

```text
c:\Users\Alex\db_final_proj\
```

Install dependencies once:

```bash
npm install
```

`npm run setup` rebuilds and seeds the database, then exits. It leaves you back at the shell.

## Contents

- [How to run commands](#how-to-run-commands)
- [What the commands print](#what-the-commands-print)
- [SQL](#sql)
- [details](#details)
- [quit, exit](#quit-exit)
- [seed](#seed)
- [counts](#counts)
- [read](#read)
- [join](#join)
- [view](#view)
- [procedure](#procedure)
- [actors](#actors)
- [get-actor](#get-actor)
- [create-actor](#create-actor)
- [update-actor](#update-actor)
- [delete-actor](#delete-actor)

## How to run commands

Start the listener from the project folder:

```bash
npm run kh
```

It prints a `kh>` prompt and waits.

- **Enter** runs the current line.
- **Shift+Enter** starts another line of the same SQL statement. The continuation prompt is `...>`.
- **Up** shows the previous command from this session. **Down** shows the next one. That history stays in memory and is cleared when the program closes.

The listener stays open and prints each result. It stops when you type `quit` or `exit`, press Ctrl+C, or close the terminal.

```text
kh> counts
kh> read Weapon
kh> quit
```

`help` prints `help.txt` and returns to the prompt. An unknown command prints one line and returns to the prompt. A command or SQL statement that fails prints its error and returns to the prompt. The listener stays open after those errors.

Arguments on the same line are separated by spaces. Wrap an argument in quotes when you want the quotes kept out of the value:

```text
kh> create-actor "Jane Doe"
```

## What the commands print

Query results print as ASCII tables.

| Cell      | Display            |
| --------- | ------------------ |
| Null      | Blank cell         |
| BLOB      | `[...]`            |
| Long text | Cut off with `...` |
| No rows   | `(no rows)`        |

`seed` prints each wiki page it reads, then one table per batch of rows. Large batches print the first 8 rows. The examples under each command are what you type at the `kh>` prompt.

## SQL

A line that starts with `SELECT`, `INSERT`, `UPDATE`, or `DELETE` is SQL. Enter runs it. Shift+Enter keeps the statement open so it can span lines:

```text
kh> SELECT name
...> FROM Item_Localization
...> WHERE locale_id = 1
...> LIMIT 5
```

Table names can be typed in any capitalization. `from item` and `from Item` both use the real `"Item"` table. The parser accepts one statement at a time. It runs `SELECT`, `INSERT`, `UPDATE`, and `DELETE`, including `WITH` queries and `RETURNING`. It refuses `CREATE`, `DROP`, `ALTER`, `TRUNCATE`, and creating procedures or other schema changes.

`SELECT` results print as a table, at most 200 rows. A write prints the affected-row count, and any `RETURNING` rows.

## details

Prints table descriptions from `Class Attribute Descriptions.txt`.

```text
kh> details
kh> details <TableName>
```

With no name, `details` lists the table names. With a name, it prints that table's columns, types, and notes. The name is matched ignoring capitalization. Example: `details Item`.

## quit, exit

Close the listener and the database connection.

```text
kh> quit
kh> exit
```

Ctrl+C and closing the terminal do the same thing. `help`, `quit`, and `exit` may be typed in any capitalization. Every other command must match the spelling below.

## seed

Rebuilds the database from scratch, then loads every table.

```text
kh> seed
```

What it does, in order:

1. Opens `data/kh`.
2. Drops the public and drizzle schemas. Every row is deleted, including voice actors you added and shop prices you changed with `procedure`.
3. Reads `drizzle/*.sql` and creates the tables, `CHECK` constraints, `UNIQUE` constraints, and indexes.
4. Reads `src/db/extras.sql` and prints that file. It adds the `Stats_Profile.char_id` foreign key, the `party_loadout` view, and the `set_item_shop_price` stored procedure.
5. Reads the Kingdom Hearts wiki. Each table is filled from the first game's page for that subject: items, accessories, weapons, abilities, synthesis, gummi blocks, gummi ships, trinity marks, item locations, the journal transcript, and the Heartless list. Shop prices are the original number. Final Mix-only rows are skipped.
6. Fills tables that have no page of their own from those pages. `Walkthrough_Boss` and `Walkthrough_Enemy` come from the walkthrough infoboxes. `Synthesis_LineItem` comes from each material page's Kingdom Hearts recipe list. Areas come from the item-location and trinity pages.
7. Reads the "Kingdom Hearts script" page and loads each scene into `Script_Section` and each spoken line into `Section_Content`.

The listener refuses to finish seeding when the database has fewer than 2000 rows.

The console prints one ASCII table per batch:

```text
TableName: reading N row(s)
```

The last line is:

```text
Database created and seeded.
```

## counts

Prints the row count of every table, or of one table.

```text
kh> counts
kh> counts Item
```

The table name can be any capitalization. The result is a table with columns `table` and `rows`. A fresh seed leaves at least 3 rows in every table, and the whole database has at least 2000 rows.

## read

Prints up to 20 rows from one table. Column names are the SQL names (snake_case), because this command runs `SELECT *`.

```text
kh> read <table> [limit] [offset]
```

The table name can be any capitalization. `read item` and `read Item` both read `"Item"`. `limit` defaults to 20 and must be an integer from 1 to 200. `offset` defaults to 0 and must be an integer of 0 or greater. Both are passed to SQL as parameters.

```text
kh> read Weapon
kh> read Section_Content 20 40
kh> read Character_Name
```

If the name is missing or not in the list, the prompt prints:

```text
Unknown table. Use one of:
Localization
...
```

Allowed table names:

|                         |                          |                       |
| ----------------------- | ------------------------ | --------------------- |
| Localization            | Voice_Actor              | World                 |
| World_Localization      | Area                     | Area_Name             |
| Item                    | Item_Localization        | Accessory             |
| Accessory_Localization  | Weapon                   | Weapon_Localization   |
| Enemy                   | Enemy_Localization       | Stats_Profile         |
| Character               | Character_Name           | Character_Voice_Actor |
| Character_Metadata      | Ability                  | Ability_User          |
| Ability_Localization    | CharacterStats_World     | CharacterStats_Reward |
| Stats_Attacks           | Attack_Localization      | World_Char_Inclusion  |
| World_Enemy_Inclusion   | Item_Location            | Trinity_Mark          |
| Synthesis_List          | Synthesis_Recipe         | Synthesis_LineItem    |
| Gummi_Block             | Gummi_Block_Localization | Gummi_Ship            |
| Gummi_Ship_Localization | Journal_Category         | Journal_Entry         |
| Script_Section          | Section_Content          | Walkthrough           |
| Walkthrough_Enemy       | Walkthrough_Boss         | Walkthrough_Reward    |
| Walkthrough_Section     | Walkthrough_Content      |                       |

BLOB columns print as `[...]`.

## join

Prints enemies by world, with HP and any item drop. English names only (`locale_id` 1).

```text
kh> join [world] [limit]
```

`world` is an optional case-insensitive part of an English world name. A lone integer is a limit instead of a world. `limit` must be from 1 to 200.

```text
kh> join Traverse
kh> join 10
kh> join Traverse 5
```

| Column       | Meaning                                              |
| ------------ | ---------------------------------------------------- |
| `world`      | World name                                           |
| `enemy`      | Enemy name                                           |
| `boss`       | `0` or `1`                                           |
| `hp`         | HP from that enemy's stat row                        |
| `drop`       | Item name, or null when that enemy has no drop row   |
| `dropChance` | Percent from 0 to 100, or null when there is no drop |

An enemy who appears in more than one world is repeated, once per world. Shadow and Soldier are the enemies with drop rows. Their drops are Potion and a synthesis shard. Enemies with no drop still appear, with `drop` and `dropChance` set to null.

## view

Reads the `party_loadout` view.

```text
kh> view [character] [limit]
```

`character` is an optional case-insensitive part of an English character name. A lone integer is a limit. `limit` must be from 1 to 200.

```text
kh> view Sora
kh> view 5
```

The view is created by `src/db/extras.sql`. It joins `Character`, `Character_Name`, `Weapon`, `Weapon_Localization`, `Ability_User`, `Ability`, and `Ability_Localization`, all at `locale_id` 1. One row is printed per character ability.

| Column          | Meaning                             |
| --------------- | ----------------------------------- |
| `characterName` | English character name              |
| `weaponName`    | English weapon name, or null        |
| `weaponStr`     | Weapon Strength, or null            |
| `abilityName`   | The ability's inventory description |

Only characters who have at least one ability appear. After a fresh seed that is Sora, Donald, and Goofy.

## procedure

Calls the stored procedure `set_item_shop_price`, then prints the updated English item row.

```text
kh> procedure <itemId> <buyPrice> <sellPrice>
```

All three arguments are required. `itemId` must be an integer of 1 or greater. `buyPrice` and `sellPrice` must be integers of 0 or greater. This example sets Potion (item 1) to buy 30 and sell 10:

```text
kh> procedure 1 30 10
```

| Column      | Meaning           |
| ----------- | ----------------- |
| `itemId`    | Item id           |
| `name`      | English item name |
| `buyPrice`  | Shop buy price    |
| `sellPrice` | Shop sell price   |

The new prices stay in `data/kh` until the next `seed`. Seed puts the original Kingdom Hearts shop price back. Potion's buy price on the items page is 25. Sell price stays 0 when that page does not list one.

Rules and failures:

- A missing or non-integer argument prints `Usage: procedure <itemId> <buyPrice> <sellPrice>`.
- An item id that is not in `Item` raises `No item with id <id>`. Nothing is changed.
- `buyPrice` and `sellPrice` must be 0 or greater. A negative value fails the `item_buy_nonnegative` or `item_sell_nonnegative` check, and the row is left unchanged.

## actors

Lists voice actors, ordered by id.

```text
kh> actors [name] [limit]
```

`name` is an optional case-insensitive part of an actor's name. A lone integer is a limit from 1 to 200.

```text
kh> actors Haley
kh> actors 5
```

| Column | Meaning          |
| ------ | ---------------- |
| `vaId` | Voice actor id   |
| `name` | Voice actor name |

A fresh seed loads the English and Japanese actors named on the character pages. Ids start at 1 and follow that page order.

## get-actor

Prints one voice actor.

```text
kh> get-actor <id|name>
```

`id` is an integer of 1 or greater. Anything else is matched against the full name, ignoring capitalization.

```text
kh> get-actor 1
kh> get-actor Haley Joel Osment
```

If nothing matches, the command prints `(no rows)`. A name is not treated as an id.

## create-actor

Inserts a voice actor and prints the new row.

```text
kh> create-actor <name>
```

The name is every argument after the command, joined with spaces. Quotes are optional:

```text
kh> create-actor "Jane Doe"
```

The new `va_id` is one higher than the current maximum. The printed row has `vaId` and `name`.

The name must be 1 to 30 characters. An empty name or a longer name prints:

```text
Voice actor name must be 1-30 characters.
```

The row remains until the next `seed`, which deletes it.

## update-actor

Changes a voice actor's name and prints the updated row.

```text
kh> update-actor <id> <name>
```

The name is every argument after the id, joined with spaces:

```text
kh> update-actor 13 "Jane Smith"
```

The name must be 1 to 30 characters, with the same error as `create-actor`. If the id is not in `Voice_Actor`, the command prints `(no rows)` and no row is changed.

## delete-actor

Deletes a voice actor and prints the deleted row.

```text
kh> delete-actor <id>
```

Example, for an actor you created and who is not linked to a character:

```text
kh> delete-actor 13
```

If the id is not in `Voice_Actor`, the command prints `(no rows)`.

If a `Character_Voice_Actor` row still points at that id, the delete fails with a foreign key error and the actor stays. Actors loaded from the character pages are linked, so deleting one of them fails. An actor you created with `create-actor` is not linked, and `delete-actor` removes that row.
