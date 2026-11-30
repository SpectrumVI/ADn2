import aasimar from '../../assets/provided/race-aasimar.png';
import barbarian from '../../assets/provided/class-barbarian.png';
import bard from '../../assets/provided/class-bard.png';
import cleric from '../../assets/provided/class-cleric.png';
import artificer from '../../assets/provided/class-artificer.jpg';
import dragonborn from '../../assets/provided/race-dragonborn.png';
import druid from '../../assets/provided/class-druid.png';
import dwarf from '../../assets/provided/race-dwarf.png';
import elf from '../../assets/provided/race-elf.png';
import fighter from '../../assets/provided/class-fighter.png';
import githzerai from '../../assets/provided/race-githzerai.png';
import gnome from '../../assets/provided/race-gnome.png';
import halfling from '../../assets/provided/race-halfling.png';
import halfOrc from '../../assets/provided/race-half-orc.png';
import rules from '../../assets/provided/reference-rules.png';
import incantation from '../../assets/provided/magic-incantation.png';
import arcane from '../../assets/provided/magic-arcane.png';
import curse from '../../assets/provided/magic-curse.png';
import ability from '../../assets/provided/magic-ability.png';
import monk from '../../assets/provided/class-monk.png';
import paladin from '../../assets/provided/class-paladin.png';
import ranger from '../../assets/provided/class-ranger.png';
import rogue from '../../assets/provided/class-rogue.png';
import sorcerer from '../../assets/provided/class-sorcerer.png';
import tiefling from '../../assets/provided/race-tiefling.png';
import warlock from '../../assets/provided/class-warlock.png';
import wizard from '../../assets/provided/class-wizard.png';
import spell from '../../assets/provided/magic-spell.webp';
import fallback from '../../assets/directory-story.jpg';

const normalize = (value) =>
  String(value || '')
    .toLocaleLowerCase('ru-RU')
    .replaceAll('ё', 'е')
    .replace(/[^a-zа-я0-9]+/g, '');

export const classArtwork = {
  artificer,
  barbarian,
  bard,
  cleric,
  druid,
  fighter,
  monk,
  paladin,
  ranger,
  rogue,
  sorcerer,
  warlock,
  wizard,
  воин: fighter,
  волшебник: wizard,
  плут: rogue,
  жрец: cleric,
  следопыт: ranger,
  бард: bard,
  монах: monk,
  паладин: paladin,
  изобретатель: artificer,
  чародей: sorcerer,
  колдун: warlock,
  варвар: barbarian,
  друид: druid,
};

const raceArtwork = {
  aasimar,
  dwarf,
  dragonborn,
  elf,
  githzerai,
  gnome,
  halfling,
  halforc: halfOrc,
  'half-orc': halfOrc,
  tiefling,
  аасимар: aasimar,
  дварф: dwarf,
  драконорожденный: dragonborn,
  эльф: elf,
  гитцерай: githzerai,
  гитзерай: githzerai,
  гном: gnome,
  полурослик: halfling,
  полуорк: halfOrc,
  тифлинг: tiefling,
};

export const spellArtwork = [
  { label: 'Заклинание', src: spell },
  { label: 'Проклятие', src: curse },
  { label: 'Заклятье', src: incantation },
  { label: 'Магия', src: arcane },
  { label: 'Способность', src: ability },
];

export function getClassArtwork(className) {
  const key = normalize(className);
  return classArtwork[key] || classArtwork[String(className || '').toLocaleLowerCase('ru-RU')];
}

export function getDirectoryArtwork(category, id, name) {
  const keys = [normalize(id), normalize(name)];
  if (category === 'races') {
    return keys.map((key) => raceArtwork[key]).find(Boolean) || fallback;
  }
  if (category === 'classes') {
    return keys.map((key) => classArtwork[key]).find(Boolean) || fallback;
  }
  if (category === 'rules') return rules;
  return spell;
}
