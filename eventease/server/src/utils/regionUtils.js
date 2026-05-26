export const inferRegion = (location) => {
  const loc = (location || '').trim().toLowerCase();
  if (!loc || loc === 'online') return 'GLOBAL';

  if (/\b(london|manchester|edinburgh|birmingham|glasgow|uk|united kingdom|england|scotland|wales)\b/.test(loc)) {
    return 'UK';
  }

  if (
    /\bindia\b/.test(loc) ||
    /\b(mumbai|delhi|bangalore|bengaluru|chennai|hyderabad|kolkata|pune|ahmedabad|jaipur|gurgaon|noida|kochi|goa)\b/.test(loc)
  ) {
    return 'IN';
  }

  if (
    /\b(paris|berlin|munich|madrid|rome|milan|amsterdam|brussels|vienna|dublin|barcelona|lisbon|france|germany|spain|italy|netherlands|belgium|austria|portugal)\b/.test(loc)
  ) {
    return 'EU';
  }

  if (/\b(new york|los angeles|chicago|houston|phoenix|san diego|seattle|austin|denver|boston|miami|atlanta|dallas|philadelphia|united states|usa)\b/.test(loc)) {
    return 'US';
  }

  if (/, [a-z]{2}$/i.test((location || '').trim())) {
    return 'US';
  }

  return 'GLOBAL';
};
