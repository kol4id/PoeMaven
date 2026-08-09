export type TPoeNinjaCategoryType =
    | 'Currency'
    | 'Fragment'
    | 'Oil'
    | 'Incubator'
    | 'Scarab'
    | 'Fossil'
    | 'Resonator'
    | 'Essence'
    | 'DivinationCard'
    | 'SkillGem'
    | 'BaseType'
    | 'HelmetEnchant'
    | 'UniqueMap'
    | 'Map'
    | 'UniqueJewel'
    | 'UniqueFlask'
    | 'UniqueWeapon'
    | 'UniqueArmour'
    | 'UniqueAccessory'
    | 'Beast'
    | 'Vial'
    | 'DeliriumOrb'
    | 'Omen'
    | 'UniqueRelic'
    | 'ClusterJewel'
    | 'BlightedMap'
    | 'BlightRavagedMap'
    | 'Invitation'
    | 'Memory'
    | 'Coffin'
    | 'AllflameEmber';

export interface IPoeNinjaCategoryInfo {
    readonly type: TPoeNinjaCategoryType;
    readonly name: string;
    readonly isCurrency: boolean;
}

export interface IPoeNinjaReceivePayDetails {
    readonly id: number;
    readonly league_id: number;
    readonly pay_currency_id: number;
    readonly get_currency_id: number;
    readonly count: number;
    readonly value: number;
    readonly listing_count: number;
}

export interface IPoeNinjaSparkLineDetails {
    readonly data: readonly number[];
    readonly totalChange: number;
}

export interface IPoeNinjaCurrencyLine {
    readonly currencyTypeName: string;
    readonly pay?: IPoeNinjaReceivePayDetails;
    readonly receive?: IPoeNinjaReceivePayDetails;
    readonly paySparkLine?: IPoeNinjaSparkLineDetails;
    readonly receiveSparkLine?: IPoeNinjaSparkLineDetails;
    readonly chaosEquivalent: number;
    readonly detailsId: string;
}

export interface IPoeNinjaCurrencyDetailsInfo {
    readonly id: number;
    readonly icon?: string;
    readonly name: string;
    readonly tradeId?: string;
}

export interface IPoeNinjaCurrencyPayload {
    readonly lines: readonly IPoeNinjaCurrencyLine[];
    readonly currencyDetails: readonly IPoeNinjaCurrencyDetailsInfo[];
}

export interface IPoeNinjaItemLine {
    readonly id: number;
    readonly name: string;
    readonly icon?: string;
    readonly chaosValue: number;
    readonly divineValue?: number;
    readonly detailsId: string;
    readonly baseType?: string;
    readonly links?: number;
    readonly variant?: string;
    readonly gemLevel?: number;
    readonly gemQuality?: number;
    readonly mapTier?: number;
}

export interface IPoeNinjaItemPayload {
    readonly lines: readonly IPoeNinjaItemLine[];
}

export interface IUnifiedPriceEntry {
    readonly id: string;
    readonly name: string;
    readonly detailsId: string;
    readonly iconUrl?: string;
    readonly priceInChaos: number;
    readonly priceInDivines: number;
    readonly categoryName: string;
    readonly categoryType: TPoeNinjaCategoryType;
    readonly details?: string;
}

export interface ICategoryCacheEntry {
    readonly timestamp: number;
    readonly entries: readonly IUnifiedPriceEntry[];
}
