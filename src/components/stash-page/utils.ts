import type { IStashItem } from '../stash-table';
import type { IUnifiedPriceEntry } from '../../services/poe-ninja/types';

export const priceStashItems = (
    stashItems: readonly IStashItem[],
    priceEntries: readonly IUnifiedPriceEntry[],
    divineRatio: number
): readonly IStashItem[] => {
    return stashItems.map((stashElement) => {
        if (stashElement.name === 'Divine Orb') {
            return {
                ...stashElement,
                pricePerUnit: 1,
                totalPrice: stashElement.quantity,
            };
        }

        if (stashElement.name === 'Chaos Orb') {
            const pricePerUnit = 1 / divineRatio;
            return {
                ...stashElement,
                pricePerUnit,
                totalPrice: stashElement.quantity * pricePerUnit,
            };
        }

        const match = priceEntries.find(
            (priceEntry) => priceEntry.name.toLowerCase() === stashElement.name.toLowerCase()
        );

        if (match) {
            const pricePerUnit = match.priceInDivines;
            return {
                ...stashElement,
                iconUrl: match.iconUrl,
                pricePerUnit,
                totalPrice: stashElement.quantity * pricePerUnit,
            };
        }

        return stashElement;
    });
};
