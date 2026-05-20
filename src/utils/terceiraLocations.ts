export type LatLngTuple = [number, number];

const terceiraFreguesias: Record<string, LatLngTuple> = {
  agualva: [38.7667, -27.1833],
  altares: [38.8028, -27.2588],
  "angra do heroismo": [38.6559, -27.221],
  biscoitos: [38.792, -27.2513],
  "cabo da praia": [38.7247, -27.0556],
  "cinco ribeiras": [38.6767, -27.2892],
  "doze ribeiras": [38.7136, -27.307],
  feteira: [38.6522, -27.1739],
  fonte: [38.7572, -27.2192],
  fontinhas: [38.7353, -27.1328],
  lajes: [38.7594, -27.1009],
  porto: [38.7098, -27.0842],
  "porto judeu": [38.6569, -27.1174],
  "porto martins": [38.7256, -27.0602],
  "posto santo": [38.6773, -27.2034],
  "praia da vitoria": [38.7278, -27.0662],
  "quatro ribeiras": [38.7704, -27.1519],
  ribeirinha: [38.7056, -27.1608],
  "santa barbara": [38.7219, -27.3016],
  "sao bartolomeu de regatos": [38.7019, -27.2448],
  "sao bento": [38.6635, -27.2058],
  "sao bras": [38.7424, -27.1689],
  "sao mateus": [38.6607, -27.2732],
  "sao mateus da calheta": [38.6607, -27.2732],
  serreta: [38.794, -27.3202],
  "terra cha": [38.6866, -27.2428],
  "vila de sao sebastiao": [38.6663, -27.0771],
  "vila nova": [38.7344, -27.1194],
};

const aliases: Record<string, string> = {
  agualva: "agualva",
  altares: "altares",
  angra: "angra do heroismo",
  "angra do heroismo": "angra do heroismo",
  biscoitos: "biscoitos",
  "cabo da praia": "cabo da praia",
  "cinco ribeiras": "cinco ribeiras",
  "doze ribeiras": "doze ribeiras",
  feteira: "feteira",
  fonte: "fonte",
  fontinhas: "fontinhas",
  lajes: "lajes",
  "lajes terceira": "lajes",
  porto: "porto",
  "porto judeu": "porto judeu",
  "porto martins": "porto martins",
  "posto santo": "posto santo",
  praia: "praia da vitoria",
  "praia da vitoria": "praia da vitoria",
  "praia vitoria": "praia da vitoria",
  "quatro ribeiras": "quatro ribeiras",
  ribeirinha: "ribeirinha",
  "santa barbara": "santa barbara",
  "sao bartolomeu": "sao bartolomeu de regatos",
  "sao bartolomeu de regatos": "sao bartolomeu de regatos",
  "sao bento": "sao bento",
  "sao bras": "sao bras",
  "sao mateus": "sao mateus da calheta",
  "sao mateus da calheta": "sao mateus da calheta",
  serrata: "serreta",
  serreta: "serreta",
  "terra cha": "terra cha",
  "vila nova": "vila nova",
  "vila de sao sebastiao": "vila de sao sebastiao",
  "sao sebastiao": "vila de sao sebastiao",
  aeroporto: "lajes",
};

export const normalizeLocationName = (value: string): string => {
  return value
    .trim()
    .toLowerCase()
    .normalize("NFD")
    .replace(/[\u0300-\u036f]/g, "")
    .replace(/[^a-z0-9\s]/g, " ")
    .replace(/\s+/g, " ");
};

export const resolveTerceiraLocation = (value: string): LatLngTuple | undefined => {
  const normalized = normalizeLocationName(value);
  if (!normalized) {
    return undefined;
  }

  const canonical = aliases[normalized] ?? normalized;
  const direct = terceiraFreguesias[canonical];
  if (direct) {
    return direct;
  }

  if (normalized.length >= 4) {
    const fuzzyKey = Object.keys(aliases).find(
      (alias) => alias.includes(normalized) || normalized.includes(alias)
    );

    if (fuzzyKey) {
      const fuzzyCanonical = aliases[fuzzyKey];
      const fuzzyMatch = terceiraFreguesias[fuzzyCanonical];
      if (fuzzyMatch) {
        return fuzzyMatch;
      }
    }
  }

  return undefined;
};
