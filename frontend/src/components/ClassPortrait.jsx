import React from 'react';

const classKeys = {
  воин: 'fighter',
  fighter: 'fighter',
  warrior: 'fighter',
  волшебник: 'wizard',
  wizard: 'wizard',
  mage: 'wizard',
  плут: 'rogue',
  rogue: 'rogue',
  thief: 'rogue',
  жрец: 'cleric',
  cleric: 'cleric',
  priest: 'cleric',
  следопыт: 'ranger',
  ranger: 'ranger',
  hunter: 'ranger',
  бард: 'bard',
  bard: 'bard',
  варвар: 'barbarian',
  barbarian: 'barbarian',
  друид: 'druid',
  druid: 'druid',
  монах: 'monk',
  monk: 'monk',
  паладин: 'paladin',
  paladin: 'paladin',
  чародей: 'sorcerer',
  sorcerer: 'sorcerer',
  колдун: 'warlock',
  warlock: 'warlock',
  изобретатель: 'artificer',
  artificer: 'artificer',
};

const symbols = {
  barbarian: <path d="M8 12c8-7 18-7 29-4-1 11-7 19-18 20L8 12Zm11 16 15 15M15 18 8 12m14 4 9-6" />,
  bard: (
    <>
      <path d="M18 26c-8-2-12 8-7 13 5 4 14 0 13-8l-2-17m0 0 12-5v20" />
      <path d="M18 26 30 23M35 8l-13 5m3-10v5" />
    </>
  ),
  cleric: (
    <>
      <circle cx="25" cy="10" r="5" />
      <path d="M25 17v25M17 25h16M12 42h26" />
    </>
  ),
  druid: (
    <>
      <path d="M25 43V16m0 17C14 33 9 26 9 16c10 0 16 6 16 17Zm0-7c0-12 7-18 17-19 0 11-5 18-17 19Zm-9 8-7 6m25-6 7 6" />
    </>
  ),
  fighter: (
    <>
      <path d="M25 5v24m-7-17 7-7 7 7M25 29l-8 13m8-13 8 13" />
      <path d="m11 26 14-7 14 7-14 17-14-17Z" />
    </>
  ),
  monk: (
    <>
      <path d="M13 25v-8a3 3 0 0 1 6 0v7-12a3 3 0 0 1 6 0v12-9a3 3 0 0 1 6 0v10-6a3 3 0 0 1 6 0v12c0 8-5 13-13 13h-3c-5 0-8-3-11-8l-5-8a3 3 0 0 1 5-3l5 6" />
    </>
  ),
  paladin: (
    <>
      <path d="M25 5v24m-8-16 8-8 8 8M25 29l-8 13m8-13 8 13" />
      <circle cx="25" cy="15" r="13" />
    </>
  ),
  ranger: (
    <>
      <path d="M14 7c20 7 20 28 0 36M14 7v36M16 25h24m-7-7 7 7-7 7" />
    </>
  ),
  rogue: (
    <>
      <path d="m25 6 13 8-4 17-9 12-9-12-4-17 13-8Z" />
      <path d="m25 18-8 8m8-8 8 8m-8-8v20" />
    </>
  ),
  sorcerer: (
    <>
      <path d="M27 5c2 9-7 11-4 18 2 4 6 3 7 0 8 8 4 20-6 20-9 0-14-8-10-16 2-5 7-8 7-14 3 3 4 6 3 9 5-4 6-10 3-17Z" />
    </>
  ),
  warlock: (
    <>
      <path d="M31 7a17 17 0 1 0 9 29A19 19 0 0 1 31 7Z" />
      <path d="M16 42 36 17m-5 6 8 1m-15 4 1 8" />
    </>
  ),
  wizard: (
    <>
      <path d="m14 33 9-27 8 12 9 15H14Zm-4 4h32M17 37l-3 6m21-6 3 6" />
      <path d="m36 8 1-4m5 8 4-2m-9 9 3 2" />
    </>
  ),
  artificer: (
    <>
      <circle cx="25" cy="25" r="8" />
      <circle cx="25" cy="25" r="17" />
      <path d="M22 4h6l1 5a17 17 0 0 1 5 2l4-3 4 4-3 4a17 17 0 0 1 2 5l5 1v6l-5 1a17 17 0 0 1-2 5l3 4-4 4-4-3a17 17 0 0 1-5 2l-1 5h-6l-1-5a17 17 0 0 1-5-2l-4 3-4-4 3-4a17 17 0 0 1-2-5l-5-1v-6l5-1a17 17 0 0 1 2-5l-3-4 4-4 4 3a17 17 0 0 1 5-2l1-5Z" />
    </>
  ),
};

export function getClassPortrait(className) {
  const name = String(className || '')
    .trim()
    .toLocaleLowerCase('ru-RU')
    .replaceAll('ё', 'е');
  return symbols[classKeys[name] || name] || null;
}

export default function ClassPortrait({ characterClass }) {
  const symbol = getClassPortrait(characterClass);
  if (!symbol) return <span className="portrait-fallback">?</span>;

  return (
    <svg
      className="portrait-svg"
      viewBox="0 0 50 50"
      fill="none"
      stroke="currentColor"
      strokeWidth="2.4"
      strokeLinecap="round"
      strokeLinejoin="round"
      aria-hidden="true"
    >
      {symbol}
    </svg>
  );
}
