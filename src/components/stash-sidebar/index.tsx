import { memo } from 'react';
import classNames from 'classnames/bind';
import style from './styles.module.scss';
import { Text } from '../../ui-kit/text';
import { Button } from '../../ui-kit/button';

const cn = classNames.bind(style);
const BLOCK_NAME = 'StashSidebar';

export interface ITab {
    id: string;
    name: string;
    value: number;
    currency: string;
    isActive?: boolean;
}

export interface IStashSidebarProps {
    tabs: ITab[];
    onTabSelect: (id: string) => void;
}

const StashSidebarComponent = ({ tabs, onTabSelect }: IStashSidebarProps) => {
    return (
        <div className={cn(BLOCK_NAME)}>
            <div className={cn(`${BLOCK_NAME}__header`)}>
                <Text variant="heading-3" as="div">Stash Tabs</Text>
                <Text variant="body-compact" color="muted" as="div">Select a tab to view</Text>
            </div>

            <div className={cn(`${BLOCK_NAME}__list`)}>
                {tabs.map((tab) => {
                    const handleTabClick = () => {
                        onTabSelect(tab.id);
                    };

                    return (
                        <button
                            key={tab.id}
                            className={cn(`${BLOCK_NAME}__item`, {
                                [`${BLOCK_NAME}__item--active`]: tab.isActive,
                            })}
                            onClick={handleTabClick}
                            type="button"
                        >
                            <Text
                                variant={tab.isActive ? 'body-bold' : 'body'}
                                color={tab.isActive ? 'primary' : 'secondary'}
                            >
                                {tab.name}
                            </Text>
                            <Text variant="body-compact" color="muted">
                                {tab.value} {tab.currency}
                            </Text>
                        </button>
                    );
                })}
            </div>

            <div className={cn(`${BLOCK_NAME}__footer`)}>
                 <Button variant="outline" isFullWidth>Manage Tabs</Button>
            </div>
        </div>
    );
};

export const StashSidebar = memo(StashSidebarComponent);
