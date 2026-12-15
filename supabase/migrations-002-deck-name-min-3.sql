-- Run this only if you already created the tables with the old 1–80 rule.
alter table decks drop constraint if exists decks_name_check;
alter table decks add constraint decks_name_check check (char_length(name) between 3 and 80);
