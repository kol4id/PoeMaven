import { memo } from 'react';
import classNames from 'classnames/bind';
import style from './styles.module.scss';
import { Text } from '../../ui-kit/text';
import { Button } from '../../ui-kit/button';

const cn = classNames.bind(style);
const BLOCK_NAME = 'StashSummary';

export interface IStashSummaryProps {
    totalValue: number;
    currencyName?: string;
    onRefresh?: () => void;
    isRefreshing?: boolean;
}

const StashSummaryComponent = ({
    totalValue,
    currencyName = 'Divines',
    onRefresh,
    isRefreshing,
}: IStashSummaryProps) => {
    return (
        <div className={cn(BLOCK_NAME)}>
            <div className={cn(`${BLOCK_NAME}__info`)}>
                <Text variant="heading-2">Total Net Worth</Text>
                <div className={cn(`${BLOCK_NAME}__value-container`)}>
                    <Text variant="heading-1" color="brand">
                        {totalValue.toLocaleString()}
                    </Text>
                    <Text variant="body-large" color="muted" className={cn(`${BLOCK_NAME}__currency`)}>
                        {currencyName}
                    </Text>
                </div>
            </div>

            <div className={cn(`${BLOCK_NAME}__actions`)}>
                <Button variant="secondary" onClick={onRefresh} isLoading={isRefreshing} className={cn(`${BLOCK_NAME}__action-btn`)}>
                    Refresh Stash
                </Button>
                <Button variant="primary" className={cn(`${BLOCK_NAME}__action-btn`)}>
                    Bulk Sell
                </Button>
            </div>
        </div>
    );
};

export const StashSummary = memo(StashSummaryComponent);
