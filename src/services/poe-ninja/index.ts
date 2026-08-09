import type {
    TPoeNinjaCategoryType,
    IPoeNinjaCategoryInfo,
    IUnifiedPriceEntry,
    ICategoryCacheEntry,
    IPoeNinjaCurrencyPayload,
    IPoeNinjaItemPayload,
} from './types';

export const POE_NINJA_CATEGORIES: readonly IPoeNinjaCategoryInfo[] = [
    { type: 'Currency', name: 'Currency', isCurrency: true },
    { type: 'Fragment', name: 'Fragments', isCurrency: true },
    { type: 'Oil', name: 'Oils', isCurrency: false },
    { type: 'Incubator', name: 'Incubators', isCurrency: false },
    { type: 'Scarab', name: 'Scarabs', isCurrency: false },
    { type: 'Fossil', name: 'Fossils', isCurrency: false },
    { type: 'Resonator', name: 'Resonators', isCurrency: false },
    { type: 'Essence', name: 'Essences', isCurrency: false },
    { type: 'DivinationCard', name: 'Divination Cards', isCurrency: false },
    { type: 'SkillGem', name: 'Skill Gems', isCurrency: false },
    { type: 'BaseType', name: 'Base Types', isCurrency: false },
    { type: 'HelmetEnchant', name: 'Helmet Enchants', isCurrency: false },
    { type: 'UniqueMap', name: 'Unique Maps', isCurrency: false },
    { type: 'Map', name: 'Maps', isCurrency: false },
    { type: 'UniqueJewel', name: 'Unique Jewels', isCurrency: false },
    { type: 'UniqueFlask', name: 'Unique Flasks', isCurrency: false },
    { type: 'UniqueWeapon', name: 'Unique Weapons', isCurrency: false },
    { type: 'UniqueArmour', name: 'Unique Armours', isCurrency: false },
    { type: 'UniqueAccessory', name: 'Unique Accessories', isCurrency: false },
    { type: 'Beast', name: 'Beasts', isCurrency: false },
    { type: 'Vial', name: 'Vials', isCurrency: false },
    { type: 'DeliriumOrb', name: 'Delirium Orbs', isCurrency: false },
    { type: 'Omen', name: 'Omens', isCurrency: false },
    { type: 'UniqueRelic', name: 'Unique Relics', isCurrency: false },
    { type: 'ClusterJewel', name: 'Cluster Jewels', isCurrency: false },
    { type: 'BlightedMap', name: 'Blighted Maps', isCurrency: false },
    { type: 'BlightRavagedMap', name: 'Blight Ravaged Maps', isCurrency: false },
    { type: 'Invitation', name: 'Invitations', isCurrency: false },
    { type: 'Memory', name: 'Memories', isCurrency: false },
    { type: 'Coffin', name: 'Coffins', isCurrency: false },
    { type: 'AllflameEmber', name: 'Allflame Embers', isCurrency: false },
];

export interface IPoeWatchLeague {
    readonly name: string;
}

const CACHE_PREFIX = 'poe_ninja_cache_';

const buildUrl = (league: string, categoryInfo: IPoeNinjaCategoryInfo, useProxy: boolean): string => {
    const endpoint = categoryInfo.isCurrency ? 'currencyoverview' : 'itemoverview';
    const baseUrl = useProxy ? '/api/poe-ninja' : 'https://poe.ninja';
    return `${baseUrl}/api/data/${endpoint}?league=${encodeURIComponent(league)}&type=${encodeURIComponent(categoryInfo.type)}`;
};

const unifyResponse = (
    payload: unknown,
    categoryInfo: IPoeNinjaCategoryInfo,
    divineRatio: number
): readonly IUnifiedPriceEntry[] => {
    if (!payload || typeof payload !== 'object') {
        return [];
    }

    const outputList: IUnifiedPriceEntry[] = [];

    if (categoryInfo.isCurrency) {
        const currencyPayload = payload as IPoeNinjaCurrencyPayload;
        const lines = currencyPayload.lines || [];
        const detailsMap = new Map<string, string>();

        const detailsList = currencyPayload.currencyDetails || [];
        for (const details of detailsList) {
            if (details.name && details.icon) {
                detailsMap.set(details.name, details.icon);
            }
        }

        for (const line of lines) {
            const priceInChaos = line.chaosEquivalent || 0;
            const priceInDivines = priceInChaos / divineRatio;
            const iconUrl = detailsMap.get(line.currencyTypeName);

            outputList.push({
                id: `${categoryInfo.type}-${line.detailsId}`,
                name: line.currencyTypeName,
                detailsId: line.detailsId,
                iconUrl,
                priceInChaos,
                priceInDivines,
                categoryName: categoryInfo.name,
                categoryType: categoryInfo.type,
            });
        }
    } else {
        const itemPayload = payload as IPoeNinjaItemPayload;
        const lines = itemPayload.lines || [];

        for (const line of lines) {
            const priceInChaos = line.chaosValue || 0;
            const priceInDivines = line.divineValue || (priceInChaos / divineRatio);

            const detailsParts: string[] = [];
            if (line.links) {
                detailsParts.push(`${line.links}L`);
            }
            if (line.mapTier) {
                detailsParts.push(`Tier ${line.mapTier}`);
            }
            if (line.gemLevel) {
                detailsParts.push(`Level ${line.gemLevel}`);
            }
            if (line.gemQuality) {
                detailsParts.push(`${line.gemQuality}% Q`);
            }
            if (line.variant) {
                detailsParts.push(line.variant);
            }

            const detailsString = detailsParts.length > 0 ? detailsParts.join(', ') : undefined;

            outputList.push({
                id: `${categoryInfo.type}-${line.detailsId}`,
                name: line.name,
                detailsId: line.detailsId,
                iconUrl: line.icon,
                priceInChaos,
                priceInDivines,
                categoryName: categoryInfo.name,
                categoryType: categoryInfo.type,
                details: detailsString,
            });
        }
    }

    return outputList;
};

export const getCachedPrices = (league: string, categoryType: TPoeNinjaCategoryType): readonly IUnifiedPriceEntry[] | null => {
    try {
        const cacheKey = `${CACHE_PREFIX}${league}_${categoryType}`;
        const rawString = localStorage.getItem(cacheKey);
        if (!rawString) {
            return null;
        }

        const cacheEntry = JSON.parse(rawString) as ICategoryCacheEntry;
        const isExpired = Date.now() - cacheEntry.timestamp > 7200000;
        if (isExpired) {
            return null;
        }

        return cacheEntry.entries;
    } catch (error) {
        console.error('Failed to read from localStorage cache:', error);
        return null;
    }
};

export const setCachedPrices = (league: string, categoryType: TPoeNinjaCategoryType, entries: readonly IUnifiedPriceEntry[]): void => {
    try {
        const cacheKey = `${CACHE_PREFIX}${league}_${categoryType}`;
        const cacheEntry: ICategoryCacheEntry = {
            timestamp: Date.now(),
            entries,
        };
        localStorage.setItem(cacheKey, JSON.stringify(cacheEntry));
    } catch (error) {
        console.error('Failed to save to localStorage cache:', error);
    }
};

export const fetchCategoryPrices = async (
    league: string,
    categoryInfo: IPoeNinjaCategoryInfo,
    divineRatio: number = 150
): Promise<readonly IUnifiedPriceEntry[]> => {
    try {
        const proxyUrl = buildUrl(league, categoryInfo, true);
        const response = await fetch(proxyUrl);
        if (response.ok) {
            const payload = await response.json();
            return unifyResponse(payload, categoryInfo, divineRatio);
        }
    } catch (error) {
        console.warn('Proxy fetch failed, falling back to public CORS proxy...', error);
    }

    const directUrl = buildUrl(league, categoryInfo, false);
    const corsProxyUrl = `https://api.allorigins.win/raw?url=${encodeURIComponent(directUrl)}`;
    const corsResponse = await fetch(corsProxyUrl);
    if (!corsResponse.ok) {
        throw new Error(`Failed to fetch prices for category ${categoryInfo.name}`);
    }
    const corsPayload = await corsResponse.json();
    return unifyResponse(corsPayload, categoryInfo, divineRatio);
};

export const getDivineRatio = async (league: string): Promise<number> => {
    const cachedCurrency = getCachedPrices(league, 'Currency');
    if (cachedCurrency) {
        const divineOrb = cachedCurrency.find(entry => entry.detailsId === 'divine-orb');
        if (divineOrb) {
            return divineOrb.priceInChaos;
        }
    }

    try {
        const categoryInfo = POE_NINJA_CATEGORIES.find(category => category.type === 'Currency')!;
        const freshCurrency = await fetchCategoryPrices(league, categoryInfo, 1);
        const divineOrb = freshCurrency.find(entry => entry.detailsId === 'divine-orb');
        if (divineOrb) {
            return divineOrb.priceInChaos;
        }
    } catch (error) {
        console.error('Failed to fetch divine ratio, using default:', error);
    }

    return 150;
};

export const getPricesForCategory = async (
    league: string,
    categoryType: TPoeNinjaCategoryType,
    forceRefresh: boolean = false
): Promise<readonly IUnifiedPriceEntry[]> => {
    const categoryInfo = POE_NINJA_CATEGORIES.find(category => category.type === categoryType);
    if (!categoryInfo) {
        throw new Error(`Unknown category type: ${categoryType}`);
    }

    if (!forceRefresh) {
        const cached = getCachedPrices(league, categoryType);
        if (cached) {
            return cached;
        }
    }

    let divineRatio = 150;
    if (categoryType !== 'Currency') {
        divineRatio = await getDivineRatio(league);
    }

    const freshEntries = await fetchCategoryPrices(league, categoryInfo, divineRatio);
    setCachedPrices(league, categoryType, freshEntries);
    return freshEntries;
};

export const fetchActiveLeagues = async (): Promise<readonly string[]> => {
    try {
        const response = await fetch('https://api.poe.watch/leagues');
        if (response.ok) {
            const data = await response.json() as readonly IPoeWatchLeague[];
            return data.map(league => league.name);
        }
    } catch (error) {
        console.error('Failed to fetch leagues from poe.watch directly:', error);
    }

    return ['Standard', 'Hardcore', 'Settlers'];
};

export const getDefaultLeague = (leagues: readonly string[]): string => {
    const defaultMatch = leagues.find(name => {
        const lowerName = name.toLowerCase();
        const isStandard = lowerName === 'standard';
        const isSsf = lowerName.includes('ssf') || lowerName.includes('solo self-found');
        const isHc = lowerName.includes('hc') || lowerName.includes('hardcore');
        const isRuthless = lowerName.includes('ruthless') || lowerName.includes('ruthels') || lowerName.includes('ruthles');
        return !isStandard && !isSsf && !isHc && !isRuthless;
    });

    return defaultMatch || leagues[0] || 'Standard';
};
