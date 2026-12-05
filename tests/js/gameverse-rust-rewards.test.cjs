'use strict';
const test=require('node:test');
const assert=require('node:assert/strict');
const fs=require('node:fs');
const game=fs.readFileSync('assets/js/principia-game-worlds.js','utf8');
const bridge=fs.readFileSync('assets/js/principia-wasm-physics.js','utf8');
const rust=fs.readFileSync('rust/src/gameverse.rs','utf8');
const wasm=fs.readFileSync('rust/src/wasm_physics.rs','utf8');

test('Gameverse XP, coins, pass threshold and ranked rating are computed by Rust',()=>{
 assert.match(game,/engine\.gameverseQuizReward\(score,n,mode,state\.rank\.rating\)/);
 assert.match(game,/award\(reward\.xp,reward\.coins\)/);
 assert.match(game,/state\.rank\.rating=reward\.rating/);
 assert.doesNotMatch(game,/score\*35\+20|score\*25|state\.rank\.rating\+=24\+score\*5/);
 assert.match(bridge,/gameverseQuizReward:\(correct,total,mode,rating\)=>compute\('gameverseQuizReward'/);
 assert.match(wasm,/gameverse_quiz_reward_json/);
 assert.match(rust,/pub fn quiz_reward/);
});

test('Rust Gameverse rewards validate input and clamp ranked rating',()=>{
 assert.match(rust,/total > 200/);
 assert.match(rust,/rating > 1_000_000/);
 assert.match(rust,/saturating_add\(rank_delta as u64\)\.min\(1_000_000\)/);
 assert.match(rust,/saturating_sub\(rank_delta\.unsigned_abs\(\)\)/);
});

test('Gameverse crafting validates and commits inventory through Rust',()=>{
 assert.match(game,/engine\.craftGameverseItem\(id,state\.materials,state\.crafted\)/);
 assert.match(game,/async function craft\(id\)/);
 assert.match(game,/principiaCraftingItems\.has\(id\)/);
 assert.match(game,/finally\{principiaCraftingItems\.delete\(id\);\}/);
 assert.doesNotMatch(game,/Object\.entries\(r\.cost\)\.every/);
 assert.match(bridge,/craftGameverseItem:\(recipeId,materials,crafted\)=>compute\('gameverseCraft'/);
 assert.match(wasm,/gameverse_craft_json/);
 assert.match(rust,/pub fn craft\(/);
});

test('Gameverse pet progression and reward updates are Rust-owned and serialized',()=>{
 assert.match(game,/engine\.gameversePetProgress\(state\.pet\.xp\+xpReward,state\.pet\.level\)/);
 assert.match(game,/let gameverseAwardQueue=Promise\.resolve\(\)/);
 assert.match(game,/state\.pet=\{\.\.\.state\.pet,xp:pet\.xp,level:pet\.level,form:pet\.form\}/);
 assert.doesNotMatch(game,/while\(state\.pet\.xp>=state\.pet\.level\*100\)/);
 assert.match(bridge,/gameversePetProgress:\(petXp,petLevel\)=>compute\('gameversePetProgress'/);
 assert.match(wasm,/gameverse_pet_progress_json/);
 assert.match(rust,/pub fn pet_progress\(pet_xp: u32, pet_level: u32\)/);
});

test('Gameverse zone, pass, and skill purchases are validated by Rust',()=>{
 assert.match(game,/engine\.gameverseUnlockZone\(id,state\.coins,state\.unlocked\)/);
 assert.match(game,/engine\.gameverseClaimPass\(Number\(tier\),state\.season\.xp,state\.season\.claimed\)/);
 assert.match(game,/engine\.gameverseBuySkill\(id,state\.coins,owned\)/);
 assert.doesNotMatch(game,/const costs=\{focus:80,recall:100,craft:120,explorer:150\}/);
 assert.doesNotMatch(game,/state\.season\.xp<\(Number\(tier\)\*100\)/);
 assert.match(rust,/pub fn unlock_zone\(/);
 assert.match(rust,/pub fn claim_pass\(/);
 assert.match(rust,/pub fn buy_skill\(/);
 assert.match(wasm,/gameverse_unlock_zone_json/);
 assert.match(wasm,/gameverse_claim_pass_json/);
 assert.match(wasm,/gameverse_buy_skill_json/);
 assert.match(bridge,/gameverseUnlockZone:/);
 assert.match(bridge,/gameverseClaimPass:/);
 assert.match(bridge,/gameverseBuySkill:/);
});

test('Gameverse transactions reject duplicate concurrent actions',()=>{
 assert.match(game,/gameversePendingActions\.has\(lock\)/);
 assert.match(game,/finally\{gameversePendingActions\.delete\(lock\);\}/);
});

test('Gameverse daily quest completion and material selection are Rust-owned',()=>{
 assert.match(game,/engine\.gameverseDailyQuest\(id,state\.daily\.done,random\[0\]\/4294967296\)/);
 assert.match(game,/async function completeDaily\(id\)/);
 assert.doesNotMatch(game,/Math\.floor\(Math\.random\(\)\*MATERIALS\.length\)/);
 assert.match(rust,/pub fn complete_daily_quest\(/);
 assert.match(wasm,/gameverse_daily_quest_json/);
 assert.match(bridge,/gameverseDailyQuest:\(id,done,materialRoll\)=>compute\('gameverseDailyQuest'/);
});

test('Gameverse treasure and random events are selected and validated by Rust',()=>{
 assert.match(game,/engine\.gameverseTreasureQuestion\(random\[0\]\/4294967296\)/);
 assert.match(game,/engine\.gameverseTreasureAnswer\(question\.id,answer,state\.events\.treasure===today\)/);
 assert.match(game,/engine\.gameverseRandomEvent\(random\[0\]\/4294967296,false\)/);
 assert.doesNotMatch(game,/const riddles=\[/);
 assert.doesNotMatch(game,/const events=\[\['Mưa sao băng'/);
 assert.match(rust,/pub fn treasure_question\(/);
 assert.match(rust,/pub fn resolve_treasure\(/);
 assert.match(rust,/pub fn random_event\(/);
 assert.match(wasm,/gameverse_treasure_question_json/);
 assert.match(wasm,/gameverse_treasure_answer_json/);
 assert.match(wasm,/gameverse_random_event_json/);
 assert.match(bridge,/gameverseTreasureQuestion:/);
 assert.match(bridge,/gameverseTreasureAnswer:/);
 assert.match(bridge,/gameverseRandomEvent:/);
});

test('Gameverse card pack purchase and random card selection are Rust-owned',()=>{
 assert.match(game,/engine\.gameverseOpenCardPack\(state\.coins,state\.collection,random\[0\]\/4294967296\)/);
 assert.doesNotMatch(game,/Math\.floor\(Math\.random\(\)\*pool\.length\)/);
 assert.match(rust,/pub fn open_card_pack\(/);
 assert.match(wasm,/gameverse_card_pack_json/);
 assert.match(bridge,/gameverseOpenCardPack:\(coins,collection,roll\)=>compute\('gameverseCardPack'/);
});

test('Gameverse season pass level and progress are calculated by Rust',()=>{
 assert.match(game,/engine\.gameverseSeasonProgress\(state\.season\.xp\+xpReward\)/);
 assert.match(game,/state\.season\.level=season\.level/);
 assert.match(game,/ready=state\.season\.level>=tier/);
 assert.doesNotMatch(game,/Math\.floor\(state\.season\.xp\/100\)/);
 assert.match(rust,/pub fn season_progress\(season_xp: u64\)/);
 assert.match(wasm,/gameverse_season_progress_json/);
 assert.match(bridge,/gameverseSeasonProgress:seasonXp=>compute\('gameverseSeasonProgress'/);
});\n
test('Gameverse daily quest history rejects duplicate and empty entries',()=>{
 assert.match(rust,/unique_done\.len\(\) != done\.len\(\)/);
 assert.match(rust,/item\.is_empty\(\) \|\| item\.len\(\) > 64/);
 assert.match(rust,/GameverseError::InvalidInventory/);
});
