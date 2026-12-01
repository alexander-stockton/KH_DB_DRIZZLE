-- Stats_Profile.char_id points at Character, and Character.stats_profile points back.
ALTER TABLE "Stats_Profile"
  ADD CONSTRAINT stats_profile_char_fk
  FOREIGN KEY (char_id) REFERENCES "Character" (char_id);

CREATE VIEW party_loadout AS
SELECT
  cn.name AS character_name,
  wl.name AS weapon_name,
  w.str AS weapon_str,
  al.inventory_description AS ability_name
FROM "Character" c
JOIN "Character_Name" cn
  ON cn.char_id = c.char_id AND cn.locale_id = 1
LEFT JOIN "Weapon" w
  ON w.weapon_id = c.weapon_id
LEFT JOIN "Weapon_Localization" wl
  ON wl.weapon_id = w.weapon_id AND wl.locale_id = 1
JOIN "Ability_User" au
  ON au.char_id = c.char_id
JOIN "Ability" a
  ON a.ability_id = au.ability_id
JOIN "Ability_Localization" al
  ON al.ability_id = a.ability_id AND al.locale_id = 1;

-- Updates the shop prices stored on Item. Called from the CLI.
CREATE PROCEDURE set_item_shop_price(p_item_id integer, p_buy integer, p_sell integer)
LANGUAGE plpgsql
AS $$
BEGIN
  UPDATE "Item"
  SET buy_price = p_buy,
      sell_price = p_sell
  WHERE item_id = p_item_id;

  IF NOT FOUND THEN
    RAISE EXCEPTION 'No item with id %', p_item_id;
  END IF;
END;
$$;
