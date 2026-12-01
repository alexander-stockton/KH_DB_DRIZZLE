CREATE TABLE "Ability" (
	"ability_id" integer PRIMARY KEY NOT NULL,
	"ap_cost" integer NOT NULL,
	"shared" smallint NOT NULL,
	CONSTRAINT "ability_shared_bool" CHECK ("Ability"."shared" in (0, 1))
);
--> statement-breakpoint
CREATE TABLE "Ability_Localization" (
	"ability_id" integer NOT NULL,
	"locale_id" integer NOT NULL,
	"inventory_description" text NOT NULL,
	CONSTRAINT "Ability_Localization_ability_id_locale_id_pk" PRIMARY KEY("ability_id","locale_id")
);
--> statement-breakpoint
CREATE TABLE "Ability_User" (
	"ability_id" integer NOT NULL,
	"char_id" integer NOT NULL,
	CONSTRAINT "Ability_User_ability_id_char_id_pk" PRIMARY KEY("ability_id","char_id")
);
--> statement-breakpoint
CREATE TABLE "Accessory" (
	"accessory_id" integer PRIMARY KEY NOT NULL,
	"buy_price" integer NOT NULL,
	"sell_price" integer NOT NULL,
	"hp" integer NOT NULL,
	"mp" integer NOT NULL,
	"ap" integer NOT NULL,
	"str" integer NOT NULL,
	"def" integer NOT NULL,
	"exp" numeric(5, 2) NOT NULL,
	"fire_resist" numeric(5, 2) NOT NULL,
	"blizzard_resist" numeric(5, 2) NOT NULL,
	"thunder_resist" numeric(5, 2) NOT NULL,
	"dark_resist" numeric(5, 2) NOT NULL
);
--> statement-breakpoint
CREATE TABLE "Accessory_Localization" (
	"accessory_id" integer NOT NULL,
	"locale_id" integer NOT NULL,
	"name" varchar(20) NOT NULL,
	"description" varchar(255) NOT NULL,
	CONSTRAINT "Accessory_Localization_accessory_id_locale_id_pk" PRIMARY KEY("accessory_id","locale_id")
);
--> statement-breakpoint
CREATE TABLE "Area" (
	"world_id" integer NOT NULL,
	"area_id" integer NOT NULL,
	CONSTRAINT "Area_world_id_area_id_pk" PRIMARY KEY("world_id","area_id"),
	CONSTRAINT "area_id_unique" UNIQUE("area_id")
);
--> statement-breakpoint
CREATE TABLE "Area_Name" (
	"area_id" integer NOT NULL,
	"locale_id" integer NOT NULL,
	"name" varchar(20) NOT NULL,
	CONSTRAINT "Area_Name_area_id_locale_id_pk" PRIMARY KEY("area_id","locale_id")
);
--> statement-breakpoint
CREATE TABLE "Attack_Localization" (
	"attack_id" integer NOT NULL,
	"locale_id" integer NOT NULL,
	"name" varchar(50) NOT NULL,
	"description" varchar(255) NOT NULL,
	CONSTRAINT "Attack_Localization_attack_id_locale_id_pk" PRIMARY KEY("attack_id","locale_id")
);
--> statement-breakpoint
CREATE TABLE "Character" (
	"char_id" integer PRIMARY KEY NOT NULL,
	"stats_profile" integer,
	"techniques_profile" integer,
	"ally" smallint NOT NULL,
	"weapon_id" integer,
	"weapon" smallint,
	CONSTRAINT "character_ally_code" CHECK ("Character"."ally" in (0, 1, 2)),
	CONSTRAINT "character_weapon_code" CHECK ("Character"."weapon" is null or "Character"."weapon" in (0, 1, 2, 3))
);
--> statement-breakpoint
CREATE TABLE "Character_Metadata" (
	"char_id" integer NOT NULL,
	"locale_id" integer NOT NULL,
	"origin" varchar(50) NOT NULL,
	"species" varchar(30) NOT NULL,
	"gender" varchar(20) NOT NULL,
	CONSTRAINT "Character_Metadata_char_id_locale_id_pk" PRIMARY KEY("char_id","locale_id")
);
--> statement-breakpoint
CREATE TABLE "Character_Name" (
	"char_id" integer NOT NULL,
	"locale_id" integer NOT NULL,
	"name" varchar(30) NOT NULL,
	CONSTRAINT "Character_Name_char_id_locale_id_pk" PRIMARY KEY("char_id","locale_id"),
	CONSTRAINT "character_name_unique" UNIQUE("name")
);
--> statement-breakpoint
CREATE TABLE "CharacterStats_Reward" (
	"stat_world_id" integer NOT NULL,
	"item_id" integer NOT NULL,
	"quantity" integer NOT NULL,
	"drop_chance" numeric(5, 2) NOT NULL,
	CONSTRAINT "CharacterStats_Reward_stat_world_id_item_id_pk" PRIMARY KEY("stat_world_id","item_id"),
	CONSTRAINT "drop_chance_percent" CHECK ("CharacterStats_Reward"."drop_chance" >= 0 and "CharacterStats_Reward"."drop_chance" <= 100)
);
--> statement-breakpoint
CREATE TABLE "CharacterStats_World" (
	"stat_profile_id" integer PRIMARY KEY NOT NULL,
	"world_id" integer NOT NULL,
	"hp" integer NOT NULL,
	"str" integer NOT NULL,
	"def" integer NOT NULL,
	"mp_rec" integer NOT NULL,
	"exp" integer NOT NULL
);
--> statement-breakpoint
CREATE TABLE "Character_Voice_Actor" (
	"char_id" integer NOT NULL,
	"va_id" integer NOT NULL,
	"locale_id" integer NOT NULL,
	CONSTRAINT "Character_Voice_Actor_char_id_va_id_locale_id_pk" PRIMARY KEY("char_id","va_id","locale_id")
);
--> statement-breakpoint
CREATE TABLE "Enemy" (
	"enemy_id" integer PRIMARY KEY NOT NULL,
	"type" smallint,
	"artwork" "bytea",
	"boss" smallint NOT NULL,
	CONSTRAINT "enemy_type_code" CHECK ("Enemy"."type" is null or "Enemy"."type" in (0, 1, 2)),
	CONSTRAINT "enemy_boss_bool" CHECK ("Enemy"."boss" in (0, 1))
);
--> statement-breakpoint
CREATE TABLE "Enemy_Localization" (
	"enemy_id" integer NOT NULL,
	"locale_id" integer NOT NULL,
	"name" varchar(30) NOT NULL,
	"description" text NOT NULL,
	CONSTRAINT "Enemy_Localization_enemy_id_locale_id_pk" PRIMARY KEY("enemy_id","locale_id")
);
--> statement-breakpoint
CREATE TABLE "Gummi_Block" (
	"g_block_id" integer PRIMARY KEY NOT NULL,
	"placement_limit" integer NOT NULL,
	"price" integer,
	"sizeX" smallint,
	"sizeY" smallint,
	"sizeZ" smallint,
	"armor" integer,
	"power" integer,
	"handling" integer,
	"shape" smallint,
	CONSTRAINT "gummi_shape_code" CHECK ("Gummi_Block"."shape" is null or "Gummi_Block"."shape" between 0 and 7)
);
--> statement-breakpoint
CREATE TABLE "Gummi_Block_Localization" (
	"g_block_id" integer NOT NULL,
	"locale_id" integer NOT NULL,
	"name" varchar(20) NOT NULL,
	"description" varchar(255) NOT NULL,
	"availability" varchar(255),
	CONSTRAINT "Gummi_Block_Localization_g_block_id_locale_id_pk" PRIMARY KEY("g_block_id","locale_id")
);
--> statement-breakpoint
CREATE TABLE "Gummi_Ship" (
	"g_ship_id" integer PRIMARY KEY NOT NULL,
	"route_source" integer,
	"route_dest" integer
);
--> statement-breakpoint
CREATE TABLE "Gummi_Ship_Localization" (
	"g_ship_id" integer NOT NULL,
	"locale_id" integer NOT NULL,
	"how_to_obtain" varchar(200) NOT NULL,
	CONSTRAINT "Gummi_Ship_Localization_g_ship_id_locale_id_pk" PRIMARY KEY("g_ship_id","locale_id")
);
--> statement-breakpoint
CREATE TABLE "Item" (
	"item_id" integer PRIMARY KEY NOT NULL,
	"rarity" integer,
	"buy_price" integer,
	"sell_price" integer,
	"hp_up" integer,
	"def_up" integer,
	"mp_up" integer,
	"ap_up" integer,
	"consumable" smallint NOT NULL,
	"key_item" smallint NOT NULL,
	"ingredient" smallint NOT NULL,
	"permanent" smallint NOT NULL,
	CONSTRAINT "item_consumable_bool" CHECK ("Item"."consumable" in (0, 1)),
	CONSTRAINT "item_key_item_bool" CHECK ("Item"."key_item" in (0, 1)),
	CONSTRAINT "item_ingredient_bool" CHECK ("Item"."ingredient" in (0, 1)),
	CONSTRAINT "item_permanent_bool" CHECK ("Item"."permanent" in (0, 1)),
	CONSTRAINT "item_buy_nonnegative" CHECK ("Item"."buy_price" is null or "Item"."buy_price" >= 0),
	CONSTRAINT "item_sell_nonnegative" CHECK ("Item"."sell_price" is null or "Item"."sell_price" >= 0)
);
--> statement-breakpoint
CREATE TABLE "Item_Localization" (
	"item_id" integer NOT NULL,
	"locale_id" integer NOT NULL,
	"name" varchar(20) NOT NULL,
	"description" varchar(255) NOT NULL,
	CONSTRAINT "Item_Localization_item_id_locale_id_pk" PRIMARY KEY("item_id","locale_id")
);
--> statement-breakpoint
CREATE TABLE "Item_Location" (
	"area_id" integer NOT NULL,
	"item_id" integer NOT NULL,
	"locale_id" integer NOT NULL,
	"how_to_obtain" text NOT NULL,
	CONSTRAINT "Item_Location_area_id_item_id_locale_id_pk" PRIMARY KEY("area_id","item_id","locale_id")
);
--> statement-breakpoint
CREATE TABLE "Journal_Category" (
	"category_id" integer NOT NULL,
	"locale_id" integer NOT NULL,
	"name" varchar(50) NOT NULL,
	CONSTRAINT "Journal_Category_category_id_locale_id_pk" PRIMARY KEY("category_id","locale_id"),
	CONSTRAINT "journal_category_id_unique" UNIQUE("category_id")
);
--> statement-breakpoint
CREATE TABLE "Journal_Entry" (
	"category_id" integer NOT NULL,
	"title" varchar(30) NOT NULL,
	"content" text NOT NULL,
	CONSTRAINT "Journal_Entry_category_id_title_pk" PRIMARY KEY("category_id","title")
);
--> statement-breakpoint
CREATE TABLE "Localization" (
	"locale_id" integer PRIMARY KEY NOT NULL,
	"language" varchar(10) NOT NULL
);
--> statement-breakpoint
CREATE TABLE "Script_Section" (
	"section_id" integer NOT NULL,
	"locale_id" integer NOT NULL,
	"name" varchar(50) NOT NULL,
	CONSTRAINT "Script_Section_section_id_locale_id_pk" PRIMARY KEY("section_id","locale_id"),
	CONSTRAINT "script_section_id_unique" UNIQUE("section_id")
);
--> statement-breakpoint
CREATE TABLE "Section_Content" (
	"section_id" integer NOT NULL,
	"title" varchar(30) NOT NULL,
	"content" text NOT NULL,
	CONSTRAINT "Section_Content_section_id_title_pk" PRIMARY KEY("section_id","title")
);
--> statement-breakpoint
CREATE TABLE "Stats_Attacks" (
	"stat_profile_id" integer NOT NULL,
	"attack_id" integer NOT NULL,
	CONSTRAINT "Stats_Attacks_stat_profile_id_attack_id_pk" PRIMARY KEY("stat_profile_id","attack_id"),
	CONSTRAINT "attack_id_unique" UNIQUE("attack_id")
);
--> statement-breakpoint
CREATE TABLE "Stats_Profile" (
	"stat_profile_id" integer PRIMARY KEY NOT NULL,
	"enemy_id" integer,
	"char_id" integer,
	"artwork" "bytea",
	"weapon_def" numeric(4, 2) NOT NULL,
	"fire_def" numeric(4, 2) NOT NULL,
	"blizzard_def" numeric(4, 2) NOT NULL,
	"thunder_def" numeric(4, 2) NOT NULL,
	"percentage_def" numeric(4, 2) NOT NULL,
	"stop_def" numeric(4, 2) NOT NULL,
	"ko_def" numeric(4, 2) NOT NULL,
	"other_def" numeric(4, 2) NOT NULL,
	CONSTRAINT "stats_profile_one_owner" CHECK (("Stats_Profile"."enemy_id" is null) <> ("Stats_Profile"."char_id" is null))
);
--> statement-breakpoint
CREATE TABLE "Synthesis_LineItem" (
	"recipe_id" integer NOT NULL,
	"item_id" integer NOT NULL,
	"quantity" integer NOT NULL,
	CONSTRAINT "Synthesis_LineItem_recipe_id_item_id_pk" PRIMARY KEY("recipe_id","item_id")
);
--> statement-breakpoint
CREATE TABLE "Synthesis_List" (
	"list_id" integer PRIMARY KEY NOT NULL,
	"unlock_after" integer NOT NULL
);
--> statement-breakpoint
CREATE TABLE "Synthesis_Recipe" (
	"recipe_id" integer PRIMARY KEY NOT NULL,
	"list_id" integer NOT NULL,
	"reward_item_id" integer,
	"reward_accessory_id" integer,
	"reward_weapon_id" integer,
	CONSTRAINT "Synthesis_Recipe_reward_item_id_unique" UNIQUE("reward_item_id"),
	CONSTRAINT "Synthesis_Recipe_reward_accessory_id_unique" UNIQUE("reward_accessory_id"),
	CONSTRAINT "Synthesis_Recipe_reward_weapon_id_unique" UNIQUE("reward_weapon_id"),
	CONSTRAINT "synthesis_one_reward" CHECK ((case when "Synthesis_Recipe"."reward_item_id" is null then 0 else 1 end
        + case when "Synthesis_Recipe"."reward_accessory_id" is null then 0 else 1 end
        + case when "Synthesis_Recipe"."reward_weapon_id" is null then 0 else 1 end) = 1)
);
--> statement-breakpoint
CREATE TABLE "Trinity_Mark" (
	"area_id" integer NOT NULL,
	"locale_id" integer NOT NULL,
	"reward" varchar(105) NOT NULL,
	"location" varchar(150) NOT NULL,
	"color" smallint NOT NULL,
	CONSTRAINT "Trinity_Mark_area_id_locale_id_reward_pk" PRIMARY KEY("area_id","locale_id","reward"),
	CONSTRAINT "trinity_color_code" CHECK ("Trinity_Mark"."color" in (0, 1, 2, 3, 4))
);
--> statement-breakpoint
CREATE TABLE "Voice_Actor" (
	"va_id" integer PRIMARY KEY NOT NULL,
	"name" varchar(30) NOT NULL
);
--> statement-breakpoint
CREATE TABLE "Walkthrough" (
	"walkthrough_id" integer NOT NULL,
	"visit_num" integer NOT NULL,
	"world_id" integer NOT NULL,
	CONSTRAINT "Walkthrough_walkthrough_id_visit_num_pk" PRIMARY KEY("walkthrough_id","visit_num"),
	CONSTRAINT "walkthrough_id_unique" UNIQUE("walkthrough_id")
);
--> statement-breakpoint
CREATE TABLE "Walkthrough_Boss" (
	"walkthrough_id" integer NOT NULL,
	"enemy_id" integer NOT NULL,
	CONSTRAINT "Walkthrough_Boss_walkthrough_id_enemy_id_pk" PRIMARY KEY("walkthrough_id","enemy_id")
);
--> statement-breakpoint
CREATE TABLE "Walkthrough_Content" (
	"section_id" integer NOT NULL,
	"title" varchar(30) NOT NULL,
	"content" text NOT NULL,
	CONSTRAINT "Walkthrough_Content_section_id_title_pk" PRIMARY KEY("section_id","title")
);
--> statement-breakpoint
CREATE TABLE "Walkthrough_Enemy" (
	"walkthrough_id" integer NOT NULL,
	"enemy_id" integer NOT NULL,
	CONSTRAINT "Walkthrough_Enemy_walkthrough_id_enemy_id_pk" PRIMARY KEY("walkthrough_id","enemy_id")
);
--> statement-breakpoint
CREATE TABLE "Walkthrough_Reward" (
	"walkthrough_id" integer PRIMARY KEY NOT NULL,
	"reward_item_id" integer,
	"reward_accessory_id" integer,
	"reward_weapon_id" integer,
	CONSTRAINT "Walkthrough_Reward_reward_item_id_unique" UNIQUE("reward_item_id"),
	CONSTRAINT "Walkthrough_Reward_reward_accessory_id_unique" UNIQUE("reward_accessory_id"),
	CONSTRAINT "Walkthrough_Reward_reward_weapon_id_unique" UNIQUE("reward_weapon_id"),
	CONSTRAINT "walkthrough_one_reward" CHECK ((case when "Walkthrough_Reward"."reward_item_id" is null then 0 else 1 end
        + case when "Walkthrough_Reward"."reward_accessory_id" is null then 0 else 1 end
        + case when "Walkthrough_Reward"."reward_weapon_id" is null then 0 else 1 end) <= 1)
);
--> statement-breakpoint
CREATE TABLE "Walkthrough_Section" (
	"walkthrough_id" integer NOT NULL,
	"section_id" integer NOT NULL,
	"locale_id" integer NOT NULL,
	"name" varchar(50) NOT NULL,
	CONSTRAINT "Walkthrough_Section_walkthrough_id_section_id_locale_id_pk" PRIMARY KEY("walkthrough_id","section_id","locale_id"),
	CONSTRAINT "walkthrough_section_id_unique" UNIQUE("section_id")
);
--> statement-breakpoint
CREATE TABLE "Weapon" (
	"weapon_id" integer PRIMARY KEY NOT NULL,
	"token" "bytea",
	"str" integer NOT NULL,
	"mp" integer NOT NULL,
	"crit_rate" numeric(3, 2),
	"crit_bonus" integer,
	"recoil" integer,
	"length" smallint,
	"size" smallint,
	"type" smallint NOT NULL,
	"buy_price" integer,
	"sell_price" integer,
	CONSTRAINT "weapon_type_code" CHECK ("Weapon"."type" in (0, 1, 2, 3)),
	CONSTRAINT "weapon_length_code" CHECK ("Weapon"."length" is null or "Weapon"."length" in (0, 1, 2)),
	CONSTRAINT "weapon_size_code" CHECK ("Weapon"."size" is null or "Weapon"."size" in (0, 1, 2))
);
--> statement-breakpoint
CREATE TABLE "Weapon_Localization" (
	"weapon_id" integer NOT NULL,
	"locale_id" integer NOT NULL,
	"name" varchar(20) NOT NULL,
	"description" varchar(255) NOT NULL,
	CONSTRAINT "Weapon_Localization_weapon_id_locale_id_pk" PRIMARY KEY("weapon_id","locale_id")
);
--> statement-breakpoint
CREATE TABLE "World" (
	"world_id" integer PRIMARY KEY NOT NULL,
	"artwork" "bytea" NOT NULL
);
--> statement-breakpoint
CREATE TABLE "World_Char_Inclusion" (
	"world_id" integer NOT NULL,
	"char_id" integer NOT NULL,
	CONSTRAINT "World_Char_Inclusion_world_id_char_id_pk" PRIMARY KEY("world_id","char_id")
);
--> statement-breakpoint
CREATE TABLE "World_Enemy_Inclusion" (
	"world_id" integer NOT NULL,
	"enemy_id" integer NOT NULL,
	CONSTRAINT "World_Enemy_Inclusion_world_id_enemy_id_pk" PRIMARY KEY("world_id","enemy_id")
);
--> statement-breakpoint
CREATE TABLE "World_Localization" (
	"world_id" integer NOT NULL,
	"locale_id" integer NOT NULL,
	"name" varchar(20) NOT NULL,
	"logo" "bytea" NOT NULL,
	"origin" varchar(50) NOT NULL,
	CONSTRAINT "World_Localization_world_id_locale_id_pk" PRIMARY KEY("world_id","locale_id")
);
--> statement-breakpoint
ALTER TABLE "Ability_Localization" ADD CONSTRAINT "Ability_Localization_ability_id_Ability_ability_id_fk" FOREIGN KEY ("ability_id") REFERENCES "public"."Ability"("ability_id") ON DELETE no action ON UPDATE no action;--> statement-breakpoint
ALTER TABLE "Ability_Localization" ADD CONSTRAINT "Ability_Localization_locale_id_Localization_locale_id_fk" FOREIGN KEY ("locale_id") REFERENCES "public"."Localization"("locale_id") ON DELETE no action ON UPDATE no action;--> statement-breakpoint
ALTER TABLE "Ability_User" ADD CONSTRAINT "Ability_User_ability_id_Ability_ability_id_fk" FOREIGN KEY ("ability_id") REFERENCES "public"."Ability"("ability_id") ON DELETE no action ON UPDATE no action;--> statement-breakpoint
ALTER TABLE "Ability_User" ADD CONSTRAINT "Ability_User_char_id_Character_char_id_fk" FOREIGN KEY ("char_id") REFERENCES "public"."Character"("char_id") ON DELETE no action ON UPDATE no action;--> statement-breakpoint
ALTER TABLE "Accessory_Localization" ADD CONSTRAINT "Accessory_Localization_accessory_id_Accessory_accessory_id_fk" FOREIGN KEY ("accessory_id") REFERENCES "public"."Accessory"("accessory_id") ON DELETE no action ON UPDATE no action;--> statement-breakpoint
ALTER TABLE "Accessory_Localization" ADD CONSTRAINT "Accessory_Localization_locale_id_Localization_locale_id_fk" FOREIGN KEY ("locale_id") REFERENCES "public"."Localization"("locale_id") ON DELETE no action ON UPDATE no action;--> statement-breakpoint
ALTER TABLE "Area" ADD CONSTRAINT "Area_world_id_World_world_id_fk" FOREIGN KEY ("world_id") REFERENCES "public"."World"("world_id") ON DELETE no action ON UPDATE no action;--> statement-breakpoint
ALTER TABLE "Area_Name" ADD CONSTRAINT "Area_Name_area_id_Area_area_id_fk" FOREIGN KEY ("area_id") REFERENCES "public"."Area"("area_id") ON DELETE no action ON UPDATE no action;--> statement-breakpoint
ALTER TABLE "Area_Name" ADD CONSTRAINT "Area_Name_locale_id_Localization_locale_id_fk" FOREIGN KEY ("locale_id") REFERENCES "public"."Localization"("locale_id") ON DELETE no action ON UPDATE no action;--> statement-breakpoint
ALTER TABLE "Attack_Localization" ADD CONSTRAINT "Attack_Localization_attack_id_Stats_Attacks_attack_id_fk" FOREIGN KEY ("attack_id") REFERENCES "public"."Stats_Attacks"("attack_id") ON DELETE no action ON UPDATE no action;--> statement-breakpoint
ALTER TABLE "Attack_Localization" ADD CONSTRAINT "Attack_Localization_locale_id_Localization_locale_id_fk" FOREIGN KEY ("locale_id") REFERENCES "public"."Localization"("locale_id") ON DELETE no action ON UPDATE no action;--> statement-breakpoint
ALTER TABLE "Character" ADD CONSTRAINT "Character_stats_profile_Stats_Profile_stat_profile_id_fk" FOREIGN KEY ("stats_profile") REFERENCES "public"."Stats_Profile"("stat_profile_id") ON DELETE no action ON UPDATE no action;--> statement-breakpoint
ALTER TABLE "Character" ADD CONSTRAINT "Character_weapon_id_Weapon_weapon_id_fk" FOREIGN KEY ("weapon_id") REFERENCES "public"."Weapon"("weapon_id") ON DELETE no action ON UPDATE no action;--> statement-breakpoint
ALTER TABLE "Character_Metadata" ADD CONSTRAINT "Character_Metadata_char_id_Character_char_id_fk" FOREIGN KEY ("char_id") REFERENCES "public"."Character"("char_id") ON DELETE no action ON UPDATE no action;--> statement-breakpoint
ALTER TABLE "Character_Metadata" ADD CONSTRAINT "Character_Metadata_locale_id_Localization_locale_id_fk" FOREIGN KEY ("locale_id") REFERENCES "public"."Localization"("locale_id") ON DELETE no action ON UPDATE no action;--> statement-breakpoint
ALTER TABLE "Character_Name" ADD CONSTRAINT "Character_Name_char_id_Character_char_id_fk" FOREIGN KEY ("char_id") REFERENCES "public"."Character"("char_id") ON DELETE no action ON UPDATE no action;--> statement-breakpoint
ALTER TABLE "Character_Name" ADD CONSTRAINT "Character_Name_locale_id_Localization_locale_id_fk" FOREIGN KEY ("locale_id") REFERENCES "public"."Localization"("locale_id") ON DELETE no action ON UPDATE no action;--> statement-breakpoint
ALTER TABLE "CharacterStats_Reward" ADD CONSTRAINT "CharacterStats_Reward_stat_world_id_CharacterStats_World_stat_profile_id_fk" FOREIGN KEY ("stat_world_id") REFERENCES "public"."CharacterStats_World"("stat_profile_id") ON DELETE no action ON UPDATE no action;--> statement-breakpoint
ALTER TABLE "CharacterStats_Reward" ADD CONSTRAINT "CharacterStats_Reward_item_id_Item_item_id_fk" FOREIGN KEY ("item_id") REFERENCES "public"."Item"("item_id") ON DELETE no action ON UPDATE no action;--> statement-breakpoint
ALTER TABLE "CharacterStats_World" ADD CONSTRAINT "CharacterStats_World_stat_profile_id_Stats_Profile_stat_profile_id_fk" FOREIGN KEY ("stat_profile_id") REFERENCES "public"."Stats_Profile"("stat_profile_id") ON DELETE no action ON UPDATE no action;--> statement-breakpoint
ALTER TABLE "CharacterStats_World" ADD CONSTRAINT "CharacterStats_World_world_id_World_world_id_fk" FOREIGN KEY ("world_id") REFERENCES "public"."World"("world_id") ON DELETE no action ON UPDATE no action;--> statement-breakpoint
ALTER TABLE "Character_Voice_Actor" ADD CONSTRAINT "Character_Voice_Actor_char_id_Character_char_id_fk" FOREIGN KEY ("char_id") REFERENCES "public"."Character"("char_id") ON DELETE no action ON UPDATE no action;--> statement-breakpoint
ALTER TABLE "Character_Voice_Actor" ADD CONSTRAINT "Character_Voice_Actor_va_id_Voice_Actor_va_id_fk" FOREIGN KEY ("va_id") REFERENCES "public"."Voice_Actor"("va_id") ON DELETE no action ON UPDATE no action;--> statement-breakpoint
ALTER TABLE "Character_Voice_Actor" ADD CONSTRAINT "Character_Voice_Actor_locale_id_Localization_locale_id_fk" FOREIGN KEY ("locale_id") REFERENCES "public"."Localization"("locale_id") ON DELETE no action ON UPDATE no action;--> statement-breakpoint
ALTER TABLE "Enemy_Localization" ADD CONSTRAINT "Enemy_Localization_enemy_id_Enemy_enemy_id_fk" FOREIGN KEY ("enemy_id") REFERENCES "public"."Enemy"("enemy_id") ON DELETE no action ON UPDATE no action;--> statement-breakpoint
ALTER TABLE "Enemy_Localization" ADD CONSTRAINT "Enemy_Localization_locale_id_Localization_locale_id_fk" FOREIGN KEY ("locale_id") REFERENCES "public"."Localization"("locale_id") ON DELETE no action ON UPDATE no action;--> statement-breakpoint
ALTER TABLE "Gummi_Block_Localization" ADD CONSTRAINT "Gummi_Block_Localization_g_block_id_Gummi_Block_g_block_id_fk" FOREIGN KEY ("g_block_id") REFERENCES "public"."Gummi_Block"("g_block_id") ON DELETE no action ON UPDATE no action;--> statement-breakpoint
ALTER TABLE "Gummi_Block_Localization" ADD CONSTRAINT "Gummi_Block_Localization_locale_id_Localization_locale_id_fk" FOREIGN KEY ("locale_id") REFERENCES "public"."Localization"("locale_id") ON DELETE no action ON UPDATE no action;--> statement-breakpoint
ALTER TABLE "Gummi_Ship" ADD CONSTRAINT "Gummi_Ship_route_source_World_world_id_fk" FOREIGN KEY ("route_source") REFERENCES "public"."World"("world_id") ON DELETE no action ON UPDATE no action;--> statement-breakpoint
ALTER TABLE "Gummi_Ship" ADD CONSTRAINT "Gummi_Ship_route_dest_World_world_id_fk" FOREIGN KEY ("route_dest") REFERENCES "public"."World"("world_id") ON DELETE no action ON UPDATE no action;--> statement-breakpoint
ALTER TABLE "Gummi_Ship_Localization" ADD CONSTRAINT "Gummi_Ship_Localization_g_ship_id_Gummi_Ship_g_ship_id_fk" FOREIGN KEY ("g_ship_id") REFERENCES "public"."Gummi_Ship"("g_ship_id") ON DELETE no action ON UPDATE no action;--> statement-breakpoint
ALTER TABLE "Gummi_Ship_Localization" ADD CONSTRAINT "Gummi_Ship_Localization_locale_id_Localization_locale_id_fk" FOREIGN KEY ("locale_id") REFERENCES "public"."Localization"("locale_id") ON DELETE no action ON UPDATE no action;--> statement-breakpoint
ALTER TABLE "Item_Localization" ADD CONSTRAINT "Item_Localization_item_id_Item_item_id_fk" FOREIGN KEY ("item_id") REFERENCES "public"."Item"("item_id") ON DELETE no action ON UPDATE no action;--> statement-breakpoint
ALTER TABLE "Item_Localization" ADD CONSTRAINT "Item_Localization_locale_id_Localization_locale_id_fk" FOREIGN KEY ("locale_id") REFERENCES "public"."Localization"("locale_id") ON DELETE no action ON UPDATE no action;--> statement-breakpoint
ALTER TABLE "Item_Location" ADD CONSTRAINT "Item_Location_area_id_Area_area_id_fk" FOREIGN KEY ("area_id") REFERENCES "public"."Area"("area_id") ON DELETE no action ON UPDATE no action;--> statement-breakpoint
ALTER TABLE "Item_Location" ADD CONSTRAINT "Item_Location_item_id_Item_item_id_fk" FOREIGN KEY ("item_id") REFERENCES "public"."Item"("item_id") ON DELETE no action ON UPDATE no action;--> statement-breakpoint
ALTER TABLE "Item_Location" ADD CONSTRAINT "Item_Location_locale_id_Localization_locale_id_fk" FOREIGN KEY ("locale_id") REFERENCES "public"."Localization"("locale_id") ON DELETE no action ON UPDATE no action;--> statement-breakpoint
ALTER TABLE "Journal_Category" ADD CONSTRAINT "Journal_Category_locale_id_Localization_locale_id_fk" FOREIGN KEY ("locale_id") REFERENCES "public"."Localization"("locale_id") ON DELETE no action ON UPDATE no action;--> statement-breakpoint
ALTER TABLE "Journal_Entry" ADD CONSTRAINT "Journal_Entry_category_id_Journal_Category_category_id_fk" FOREIGN KEY ("category_id") REFERENCES "public"."Journal_Category"("category_id") ON DELETE no action ON UPDATE no action;--> statement-breakpoint
ALTER TABLE "Script_Section" ADD CONSTRAINT "Script_Section_locale_id_Localization_locale_id_fk" FOREIGN KEY ("locale_id") REFERENCES "public"."Localization"("locale_id") ON DELETE no action ON UPDATE no action;--> statement-breakpoint
ALTER TABLE "Section_Content" ADD CONSTRAINT "Section_Content_section_id_Script_Section_section_id_fk" FOREIGN KEY ("section_id") REFERENCES "public"."Script_Section"("section_id") ON DELETE no action ON UPDATE no action;--> statement-breakpoint
ALTER TABLE "Stats_Attacks" ADD CONSTRAINT "Stats_Attacks_stat_profile_id_Stats_Profile_stat_profile_id_fk" FOREIGN KEY ("stat_profile_id") REFERENCES "public"."Stats_Profile"("stat_profile_id") ON DELETE no action ON UPDATE no action;--> statement-breakpoint
ALTER TABLE "Stats_Profile" ADD CONSTRAINT "Stats_Profile_enemy_id_Enemy_enemy_id_fk" FOREIGN KEY ("enemy_id") REFERENCES "public"."Enemy"("enemy_id") ON DELETE no action ON UPDATE no action;--> statement-breakpoint
ALTER TABLE "Synthesis_LineItem" ADD CONSTRAINT "Synthesis_LineItem_recipe_id_Synthesis_Recipe_recipe_id_fk" FOREIGN KEY ("recipe_id") REFERENCES "public"."Synthesis_Recipe"("recipe_id") ON DELETE no action ON UPDATE no action;--> statement-breakpoint
ALTER TABLE "Synthesis_LineItem" ADD CONSTRAINT "Synthesis_LineItem_item_id_Item_item_id_fk" FOREIGN KEY ("item_id") REFERENCES "public"."Item"("item_id") ON DELETE no action ON UPDATE no action;--> statement-breakpoint
ALTER TABLE "Synthesis_Recipe" ADD CONSTRAINT "Synthesis_Recipe_list_id_Synthesis_List_list_id_fk" FOREIGN KEY ("list_id") REFERENCES "public"."Synthesis_List"("list_id") ON DELETE no action ON UPDATE no action;--> statement-breakpoint
ALTER TABLE "Synthesis_Recipe" ADD CONSTRAINT "Synthesis_Recipe_reward_item_id_Item_item_id_fk" FOREIGN KEY ("reward_item_id") REFERENCES "public"."Item"("item_id") ON DELETE no action ON UPDATE no action;--> statement-breakpoint
ALTER TABLE "Synthesis_Recipe" ADD CONSTRAINT "Synthesis_Recipe_reward_accessory_id_Accessory_accessory_id_fk" FOREIGN KEY ("reward_accessory_id") REFERENCES "public"."Accessory"("accessory_id") ON DELETE no action ON UPDATE no action;--> statement-breakpoint
ALTER TABLE "Synthesis_Recipe" ADD CONSTRAINT "Synthesis_Recipe_reward_weapon_id_Weapon_weapon_id_fk" FOREIGN KEY ("reward_weapon_id") REFERENCES "public"."Weapon"("weapon_id") ON DELETE no action ON UPDATE no action;--> statement-breakpoint
ALTER TABLE "Trinity_Mark" ADD CONSTRAINT "Trinity_Mark_area_id_Area_area_id_fk" FOREIGN KEY ("area_id") REFERENCES "public"."Area"("area_id") ON DELETE no action ON UPDATE no action;--> statement-breakpoint
ALTER TABLE "Trinity_Mark" ADD CONSTRAINT "Trinity_Mark_locale_id_Localization_locale_id_fk" FOREIGN KEY ("locale_id") REFERENCES "public"."Localization"("locale_id") ON DELETE no action ON UPDATE no action;--> statement-breakpoint
ALTER TABLE "Walkthrough" ADD CONSTRAINT "Walkthrough_world_id_World_world_id_fk" FOREIGN KEY ("world_id") REFERENCES "public"."World"("world_id") ON DELETE no action ON UPDATE no action;--> statement-breakpoint
ALTER TABLE "Walkthrough_Boss" ADD CONSTRAINT "Walkthrough_Boss_walkthrough_id_Walkthrough_walkthrough_id_fk" FOREIGN KEY ("walkthrough_id") REFERENCES "public"."Walkthrough"("walkthrough_id") ON DELETE no action ON UPDATE no action;--> statement-breakpoint
ALTER TABLE "Walkthrough_Boss" ADD CONSTRAINT "Walkthrough_Boss_enemy_id_Enemy_enemy_id_fk" FOREIGN KEY ("enemy_id") REFERENCES "public"."Enemy"("enemy_id") ON DELETE no action ON UPDATE no action;--> statement-breakpoint
ALTER TABLE "Walkthrough_Content" ADD CONSTRAINT "Walkthrough_Content_section_id_Walkthrough_Section_section_id_fk" FOREIGN KEY ("section_id") REFERENCES "public"."Walkthrough_Section"("section_id") ON DELETE no action ON UPDATE no action;--> statement-breakpoint
ALTER TABLE "Walkthrough_Enemy" ADD CONSTRAINT "Walkthrough_Enemy_walkthrough_id_Walkthrough_walkthrough_id_fk" FOREIGN KEY ("walkthrough_id") REFERENCES "public"."Walkthrough"("walkthrough_id") ON DELETE no action ON UPDATE no action;--> statement-breakpoint
ALTER TABLE "Walkthrough_Enemy" ADD CONSTRAINT "Walkthrough_Enemy_enemy_id_Enemy_enemy_id_fk" FOREIGN KEY ("enemy_id") REFERENCES "public"."Enemy"("enemy_id") ON DELETE no action ON UPDATE no action;--> statement-breakpoint
ALTER TABLE "Walkthrough_Reward" ADD CONSTRAINT "Walkthrough_Reward_walkthrough_id_Walkthrough_walkthrough_id_fk" FOREIGN KEY ("walkthrough_id") REFERENCES "public"."Walkthrough"("walkthrough_id") ON DELETE no action ON UPDATE no action;--> statement-breakpoint
ALTER TABLE "Walkthrough_Reward" ADD CONSTRAINT "Walkthrough_Reward_reward_item_id_Item_item_id_fk" FOREIGN KEY ("reward_item_id") REFERENCES "public"."Item"("item_id") ON DELETE no action ON UPDATE no action;--> statement-breakpoint
ALTER TABLE "Walkthrough_Reward" ADD CONSTRAINT "Walkthrough_Reward_reward_accessory_id_Accessory_accessory_id_fk" FOREIGN KEY ("reward_accessory_id") REFERENCES "public"."Accessory"("accessory_id") ON DELETE no action ON UPDATE no action;--> statement-breakpoint
ALTER TABLE "Walkthrough_Reward" ADD CONSTRAINT "Walkthrough_Reward_reward_weapon_id_Weapon_weapon_id_fk" FOREIGN KEY ("reward_weapon_id") REFERENCES "public"."Weapon"("weapon_id") ON DELETE no action ON UPDATE no action;--> statement-breakpoint
ALTER TABLE "Walkthrough_Section" ADD CONSTRAINT "Walkthrough_Section_walkthrough_id_Walkthrough_walkthrough_id_fk" FOREIGN KEY ("walkthrough_id") REFERENCES "public"."Walkthrough"("walkthrough_id") ON DELETE no action ON UPDATE no action;--> statement-breakpoint
ALTER TABLE "Walkthrough_Section" ADD CONSTRAINT "Walkthrough_Section_locale_id_Localization_locale_id_fk" FOREIGN KEY ("locale_id") REFERENCES "public"."Localization"("locale_id") ON DELETE no action ON UPDATE no action;--> statement-breakpoint
ALTER TABLE "Weapon_Localization" ADD CONSTRAINT "Weapon_Localization_weapon_id_Weapon_weapon_id_fk" FOREIGN KEY ("weapon_id") REFERENCES "public"."Weapon"("weapon_id") ON DELETE no action ON UPDATE no action;--> statement-breakpoint
ALTER TABLE "Weapon_Localization" ADD CONSTRAINT "Weapon_Localization_locale_id_Localization_locale_id_fk" FOREIGN KEY ("locale_id") REFERENCES "public"."Localization"("locale_id") ON DELETE no action ON UPDATE no action;--> statement-breakpoint
ALTER TABLE "World_Char_Inclusion" ADD CONSTRAINT "World_Char_Inclusion_world_id_World_world_id_fk" FOREIGN KEY ("world_id") REFERENCES "public"."World"("world_id") ON DELETE no action ON UPDATE no action;--> statement-breakpoint
ALTER TABLE "World_Char_Inclusion" ADD CONSTRAINT "World_Char_Inclusion_char_id_Character_char_id_fk" FOREIGN KEY ("char_id") REFERENCES "public"."Character"("char_id") ON DELETE no action ON UPDATE no action;--> statement-breakpoint
ALTER TABLE "World_Enemy_Inclusion" ADD CONSTRAINT "World_Enemy_Inclusion_world_id_World_world_id_fk" FOREIGN KEY ("world_id") REFERENCES "public"."World"("world_id") ON DELETE no action ON UPDATE no action;--> statement-breakpoint
ALTER TABLE "World_Enemy_Inclusion" ADD CONSTRAINT "World_Enemy_Inclusion_enemy_id_Enemy_enemy_id_fk" FOREIGN KEY ("enemy_id") REFERENCES "public"."Enemy"("enemy_id") ON DELETE no action ON UPDATE no action;--> statement-breakpoint
ALTER TABLE "World_Localization" ADD CONSTRAINT "World_Localization_world_id_World_world_id_fk" FOREIGN KEY ("world_id") REFERENCES "public"."World"("world_id") ON DELETE no action ON UPDATE no action;--> statement-breakpoint
ALTER TABLE "World_Localization" ADD CONSTRAINT "World_Localization_locale_id_Localization_locale_id_fk" FOREIGN KEY ("locale_id") REFERENCES "public"."Localization"("locale_id") ON DELETE no action ON UPDATE no action;--> statement-breakpoint
CREATE INDEX "enemy_boss_idx" ON "Enemy" USING btree ("boss");--> statement-breakpoint
CREATE INDEX "item_name_idx" ON "Item_Localization" USING btree ("name");