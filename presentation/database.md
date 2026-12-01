# Database diagram

The boxes below are the entity swimlanes in `DB final proj.drawio`. A line is a foreign key drawn between those entities. `1` means exactly one row, `0..1` means the key can be null, and `*` means many rows. `PK` is the primary key.

`Localization` is the shared parent for every translated name and description. Each of these tables stores `locale_id` and requires one `Localization` row:

```
                         +------------------+
                         | Localization     |
                         | PK locale_id     |
                         +--------+---------+
                                  | 1
          +-----------------------+------------------------+
          | *                      | *                      | *
          v                        v                        v
+----------------------+  +----------------------+  +----------------------+
| Item_Localization    |  | Accessory_           |  | Weapon_Localization  |
| Enemy_Localization   |  | Localization         |  | Gummi_Block_         |
| Attack_Localization  |  | Character_Name       |  | Localization         |
| World_Localization   |  | Character_Metadata   |  | Gummi_Ship_          |
| Area_Name            |  | Character_Voice_     |  | Localization         |
| Item_Location        |  | Actor                |  | Journal_Category     |
| Trinity_Mark         |  | Ability_Localization |  | Script_Section       |
+----------------------+  +----------------------+  | Walkthrough_Section  |
                                                    +----------------------+
```

Characters, weapons, abilities, and combat stats:

```
+------------------+  0..1   +------------------+  0..1   +------------------+
| Weapon           |<--------| Character        |-------->| Stats_Profile    |
| PK weapon_id     |         | PK char_id       |         | PK stat_profile_ |
+------------------+         +--+----+----+-----+         |    id            |
                                |    |    |               +--+----+----------+
                     1          |    |    | 1                |    | 0..1
            +-------------------+    |    +----------+       |    |
            | *                      | *             | *     |    v
            v                        v               v       |  +------------------+
+----------------------+  +----------------------+  +------+ |  | Enemy            |
| Character_Name       |  | Character_Metadata   |  | Abil-| |  | PK enemy_id      |
| PK char_id, locale_id|  | PK char_id, locale_id|  | ity_ | |  +------------------+
+----------------------+  +----------------------+  | User | |
                                                    +--+---+ |
                                                       | *   |
                                                       | 1   |
                                                       v     |
                                                +------------+|
                                                | Ability    |+
                                                | PK ability_|
                                                |    id      |
                                                +------------+

Stats_Profile also points at Character.char_id (0..1). A check requires
exactly one of enemy_id or char_id.

+------------------+  1     +------------------------+  1     +------------------+
| Stats_Profile    |<-------| CharacterStats_World   |------->| World            |
|                  |        | PK stat_profile_id     |        | PK world_id      |
+--+---------------+        +-----------+------------+        +------------------+
   | 1                                  | 1
   | *                                  | *
   v                                    v
+------------------+         +------------------------+  1     +------------------+
| Stats_Attacks    |         | CharacterStats_Reward  |------->| Item             |
| PK stat_profile_ |         | PK stat_world_id,      |        | PK item_id       |
|    id, attack_id |         |    item_id             |        +------------------+
+--------+---------+         +------------------------+
         | 1
         | *
         v
+----------------------+
| Attack_Localization  |
| PK attack_id,        |
|    locale_id         |
+----------------------+
```

`Character_Voice_Actor` ties a character to a voice actor in one locale:

```
+------------------+  1     +------------------------+  1     +------------------+
| Character        |<-------| Character_Voice_Actor  |------->| Voice_Actor      |
| PK char_id       |        | PK char_id, va_id,     |        | PK va_id         |
+------------------+        |    locale_id           |        +------------------+
                            +------------------------+
```

Worlds, areas, who appears there, and what you can find:

```
+------------------+  1
| World            |<----------------------------------------------+
| PK world_id      |<---------------------------+                  |
+--+----+----+-----+                            |                  |
   |    |    | 1                                | 1                | 1
   | *  | *  +------------------+               |                  |
   |    |                       | *             | *                |
   v    v                       v               v                  |
+-----------+ +----------------+ +----------------+ +----------------+
| Area      | | World_Char_    | | World_Enemy_   | | Walkthrough    |
| PK world_ | | Inclusion      | | Inclusion      | | PK walkthrough_|
| id,       | | PK world_id,   | | PK world_id,   | |    id,         |
| area_id   | |    char_id     | |    enemy_id    | |    visit_num   |
+-----+-----+ +-------+--------+ +-------+--------+ +----------------+
      | 1             | 1                | 1
      |               v                  v
      |        +--------------+   +--------------+
      |        | Character    |   | Enemy        |
      |        +--------------+   +--------------+
      |
   +-- * Area_Name          (PK area_id, locale_id)
   +-- * Item_Location      (PK area_id, item_id, locale_id) --> Item
   +-- * Trinity_Mark       (PK area_id, locale_id, reward)

Gummi_Ship.route_source and route_dest each point at World (0..1).
```

Items, accessories, weapons, and synthesis. A recipe points at exactly one of Item, Accessory, or Weapon:

```
+------------------+  1     +------------------+
| Synthesis_List   |<-------| Synthesis_Recipe |
| PK list_id       |        | PK recipe_id     |
+------------------+        +--+----+----+-----+
                               |    |    | 0..1, exactly one is set
                               v    v    v
                            Item  Accessory  Weapon

+------------------+  1     +----------------------+  1     +------------------+
| Synthesis_Recipe |<-------| Synthesis_LineItem   |------->| Item             |
|                  |        | PK recipe_id, item_id|        |                  |
+------------------+        +----------------------+        +------------------+

Item, Accessory, and Weapon each have a localization table
(PK id + locale_id) pointing back at the parent row.
```

Journal, script, and walkthrough text:

```
+----------------------+  1     +------------------+
| Journal_Category     |<-------| Journal_Entry    |
| PK category_id,      |        | PK category_id,  |
|    locale_id         |        |    title         |
+----------------------+        +------------------+

+----------------------+  1     +------------------+
| Script_Section       |<-------| Section_Content  |
| PK section_id,       |        | PK section_id,   |
|    locale_id         |        |    title         |
+----------------------+        +------------------+

+------------------+  1
| Walkthrough      |<------+---------------------------+
| PK walkthrough_  |       |                           |
|    id, visit_num |       |                           |
+--+---------------+       |                           |
   | 1                     | 1                         | 1
   | *                     | *                         | *
   v                       v                           v
+------------------+ +------------------+ +------------------------+
| Walkthrough_     | | Walkthrough_Boss | | Walkthrough_Section    |
| Enemy            | | PK walkthrough_  | | PK walkthrough_id,     |
| PK walkthrough_  | |    id, enemy_id  | |    section_id,         |
|    id, enemy_id  | +--------+---------+ |    locale_id           |
+--------+---------+          | 1         +-----------+------------+
         | 1                  v                       | 1
         v            +--------------+                | *
+--------------+      | Enemy        |                v
| Enemy        |      +--------------+     +------------------------+
+--------------+                           | Walkthrough_Content    |
                                           | PK section_id, title   |
                                           +------------------------+

+------------------+  1     +------------------------+
| Walkthrough      |<-------| Walkthrough_Reward     |
|                  |        | PK walkthrough_id      |
+------------------+        +--+------+--------------+
                               |      | 0..1, at most one is set
                               v      v
                         Item / Accessory / Weapon
```

Gummi pieces and ships:

```
+------------------+  1     +---------------------------+
| Gummi_Block      |<-------| Gummi_Block_Localization  |
| PK g_block_id    |        | PK g_block_id, locale_id  |
+------------------+        +---------------------------+

+------------------+  1     +---------------------------+
| Gummi_Ship       |<-------| Gummi_Ship_Localization   |
| PK g_ship_id     |        | PK g_ship_id, locale_id   |
+------------------+        +---------------------------+
```

`Item.name` has the index `item_name_idx`. `Enemy.boss` has the index `enemy_boss_idx`. Checks on the tables limit coded columns such as ally, weapon type, enemy type, and trinity color to the values drawn on the entities.

The running database also has the view `party_loadout` and the procedure `set_item_shop_price`. Both are created in `src/db/extras.sql` after the tables exist. They are not swimlanes in the drawio file.
