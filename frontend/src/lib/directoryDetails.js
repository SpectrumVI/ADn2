const raceOptions = {
  elf: {
    title: 'Подрасы и происхождение',
    items: ['Высший эльф', 'Лесной эльф', 'Дроу'],
  },
  dwarf: {
    title: 'Подрасы',
    items: ['Горный дварф', 'Холмовой дварф'],
  },
  tiefling: {
    title: 'Линии происхождения',
    items: ['Асмодей', 'Зариэль', 'Мефистофель'],
  },
  halfling: {
    title: 'Подрасы',
    items: ['Легконогий', 'Коренастый', 'Призрачный'],
  },
  dragonborn: {
    title: 'Драконье наследие',
    items: ['Красный', 'Синий', 'Зелёный', 'Чёрный', 'Белый'],
  },
  human: {
    title: 'Варианты происхождения',
    items: ['Обычный человек', 'Вариантный человек'],
  },
  aasimar: {
    title: 'Небесное наследие',
    items: ['Защитник', 'Карающий', 'Падший'],
  },
  githzerai: {
    title: 'Ветви народа гитов',
    items: ['Гитцерай', 'Гитьянки'],
  },
  gnome: {
    title: 'Подрасы',
    items: ['Лесной гном', 'Скальный гном', 'Глубинный гном'],
  },
  halforc: {
    title: 'Происхождение',
    items: ['Отдельные подрасы в базовых правилах не указаны.'],
  },
};

const classOptions = {
  barbarian: ['Берсерк', 'Тотемный воин', 'Страж предков', 'Фанатик'],
  bard: ['Знания', 'Доблесть', 'Гламур', 'Мечи'],
  cleric: ['Жизнь', 'Свет', 'Обман', 'Война'],
  druid: ['Земля', 'Луна', 'Сны', 'Пастырь'],
  fighter: ['Чемпион', 'Мастер боевых искусств', 'Мистический рыцарь', 'Самурай'],
  monk: ['Открытая ладонь', 'Тень', 'Четыре стихии', 'Милосердие'],
  paladin: ['Преданность', 'Древние', 'Месть', 'Дозорные'],
  ranger: ['Охотник', 'Повелитель зверей', 'Мрачный охотник', 'Странник фей'],
  rogue: ['Вор', 'Убийца', 'Мистический ловкач', 'Дуэлянт'],
  sorcerer: ['Драконья кровь', 'Дикая магия', 'Божественная душа', 'Теневая магия'],
  warlock: ['Исчадие', 'Архифея', 'Великий древний', 'Проклятый клинок'],
  wizard: ['Ограждение', 'Вызов', 'Прорицание', 'Некромантия'],
  artificer: ['Алхимик', 'Артиллерист', 'Боевой кузнец', 'Бронник'],
};

const normalize = (value) =>
  String(value || '')
    .toLocaleLowerCase('ru-RU')
    .replaceAll('ё', 'е')
    .replace(/[^a-zа-я0-9]+/g, '');

const raceIds = {
  эльф: 'elf',
  дварф: 'dwarf',
  тифлинг: 'tiefling',
  полурослик: 'halfling',
  драконорожденный: 'dragonborn',
  человек: 'human',
  аасимар: 'aasimar',
  гитцерай: 'githzerai',
  гитзерай: 'githzerai',
  гном: 'gnome',
  полуорк: 'halforc',
};

const classIds = {
  варвар: 'barbarian',
  бард: 'bard',
  жрец: 'cleric',
  друид: 'druid',
  воин: 'fighter',
  монах: 'monk',
  паладин: 'paladin',
  следопыт: 'ranger',
  плут: 'rogue',
  чародей: 'sorcerer',
  колдун: 'warlock',
  волшебник: 'wizard',
  изобретатель: 'artificer',
};

export function getDirectoryOptions(article) {
  const id = normalize(article?.id || article?.name);
  if (article?.type === 'Раса') {
    const key = raceIds[id] || id;
    const entry = raceOptions[key];
    return entry && { ...entry, note: 'Доступные варианты зависят от редакции правил и мира.' };
  }
  if (article?.type === 'Класс') {
    const key = classIds[id] || id;
    const items = classOptions[key];
    return (
      items && {
        title: 'Подклассы',
        items,
        note: 'Это примеры; точный выбор зависит от редакции и договорённости с мастером.',
      }
    );
  }
  return null;
}
