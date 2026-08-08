import { memo } from 'react';
import classNames from 'classnames/bind';
import style from './styles.module.scss';
import { Text } from '../../ui-kit/text';

const cn = classNames.bind(style);
const BLOCK_NAME = 'StashTable';

export interface IStashItem {
    id: string;
    iconUrl?: string;
    name: string;
    quantity: number;
    pricePerUnit: number;
    totalPrice: number;
}

export interface IStashTableProps {
    items: IStashItem[];
    currencyName?: string;
    isLoading?: boolean;
}

const StashTableComponent = ({ items, currencyName = 'Chaos', isLoading }: IStashTableProps) => {
    if (isLoading) {
        return (
            <div className={cn(BLOCK_NAME, `${BLOCK_NAME}--loading`)}>
                <Text variant="body" color="muted">Loading items...</Text>
            </div>
        );
    }

    if (!items.length) {
        return (
            <div className={cn(BLOCK_NAME, `${BLOCK_NAME}--empty`)}>
                <Text variant="body" color="muted">No items found in this tab.</Text>
            </div>
        );
    }

    return (
        <div className={cn(BLOCK_NAME)}>
            <div className={cn(`${BLOCK_NAME}__header`)}>
                <div className={cn(`${BLOCK_NAME}__cell`, `${BLOCK_NAME}__cell--item`)}>
                    <Text variant="label" color="muted">Item</Text>
                </div>
                <div className={cn(`${BLOCK_NAME}__cell`, `${BLOCK_NAME}__cell--quantity`)}>
                    <Text variant="label" color="muted">Quantity</Text>
                </div>
                <div className={cn(`${BLOCK_NAME}__cell`, `${BLOCK_NAME}__cell--price`)}>
                    <Text variant="label" color="muted">Price ({currencyName})</Text>
                </div>
                <div className={cn(`${BLOCK_NAME}__cell`, `${BLOCK_NAME}__cell--total`)}>
                    <Text variant="label" color="muted">Total ({currencyName})</Text>
                </div>
            </div>

            <div className={cn(`${BLOCK_NAME}__body`)}>
                {items.map((item) => (
                    <div key={item.id} className={cn(`${BLOCK_NAME}__row`)}>
                        <div className={cn(`${BLOCK_NAME}__cell`, `${BLOCK_NAME}__cell--item`)}>
                            {item.iconUrl && (
                                <img
                                    src={item.iconUrl}
                                    alt={item.name}
                                    className={cn(`${BLOCK_NAME}__icon`)}
                                />
                            )}
                            <Text variant="body-bold">{item.name}</Text>
                        </div>
                        <div className={cn(`${BLOCK_NAME}__cell`, `${BLOCK_NAME}__cell--quantity`)}>
                            <Text variant="body">{item.quantity.toLocaleString()}</Text>
                        </div>
                        <div className={cn(`${BLOCK_NAME}__cell`, `${BLOCK_NAME}__cell--price`)}>
                            <Text variant="body">{item.pricePerUnit.toLocaleString(undefined, { minimumFractionDigits: 1, maximumFractionDigits: 2 })}</Text>
                        </div>
                        <div className={cn(`${BLOCK_NAME}__cell`, `${BLOCK_NAME}__cell--total`)}>
                            <Text variant="body-bold" color="brand">{item.totalPrice.toLocaleString(undefined, { minimumFractionDigits: 1, maximumFractionDigits: 2 })}</Text>
                        </div>
                    </div>
                ))}
            </div>
        </div>
    );
};

export const StashTable = memo(StashTableComponent);
