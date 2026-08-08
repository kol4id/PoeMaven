import type { ITab } from '../stash-sidebar';
import type { IStashItem } from '../stash-table';

export const MOCK_TABS: ITab[] = [
    { id: '1', name: 'Currency', value: 145.5, currency: 'div' },
    { id: '2', name: 'Fragments', value: 42.1, currency: 'div' },
    { id: '3', name: 'Divination Cards', value: 89.0, currency: 'div' },
    { id: '4', name: 'Essences', value: 12.4, currency: 'div' },
    { id: '5', name: 'Fossils', value: 5.2, currency: 'div' },
];

export const MOCK_ITEMS: Record<string, IStashItem[]> = {
    '1': [
        { id: 'i1', name: 'Divine Orb', quantity: 140, pricePerUnit: 1, totalPrice: 140 },
        { id: 'i2', name: 'Chaos Orb', quantity: 650, pricePerUnit: 0.005, totalPrice: 3.25 },
        { id: 'i3', name: 'Exalted Orb', quantity: 15, pricePerUnit: 0.15, totalPrice: 2.25 },
    ],
    '2': [
        { id: 'i4', name: 'Simulacrum', quantity: 5, pricePerUnit: 0.5, totalPrice: 2.5 },
        { id: 'i5', name: 'Crescent Splinter', quantity: 150, pricePerUnit: 0.1, totalPrice: 15 },
    ]
};
