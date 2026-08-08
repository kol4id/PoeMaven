import { useState, useMemo, useCallback, memo } from 'react';
import { StashLayout } from '../stash-layout';
import { StashSidebar } from '../stash-sidebar';
import { StashSummary } from '../stash-summary';
import { StashTable } from '../stash-table';
import { MOCK_TABS, MOCK_ITEMS } from './constants';

const StashPageComponent = () => {
    const [activeTabId, setActiveTabId] = useState<string>(MOCK_TABS[0].id);
    const [isRefreshing, setIsRefreshing] = useState(false);

    const handleTabSelect = useCallback((id: string) => {
        setActiveTabId(id);
    }, []);

    const handleRefresh = useCallback(() => {
        setIsRefreshing(true);
        // Simulate API call
        setTimeout(() => setIsRefreshing(false), 1000);
    }, []);

    // Derived state
    const tabsWithActiveState = useMemo(() => {
        return MOCK_TABS.map(tab => ({
            ...tab,
            isActive: tab.id === activeTabId
        }));
    }, [activeTabId]);

    const currentItems = useMemo(() => {
        return MOCK_ITEMS[activeTabId] || [];
    }, [activeTabId]);

    const totalNetWorth = useMemo(() => {
        return MOCK_TABS.reduce((sum, tab) => sum + tab.value, 0);
    }, []);

    const sidebar = (
        <StashSidebar
            tabs={tabsWithActiveState}
            onTabSelect={handleTabSelect}
        />
    );

    return (
        <StashLayout sidebar={sidebar}>
            <StashSummary
                totalValue={totalNetWorth}
                onRefresh={handleRefresh}
                isRefreshing={isRefreshing}
            />
            <StashTable
                items={currentItems}
                isLoading={isRefreshing}
            />
        </StashLayout>
    );
};

export const StashPage = memo(StashPageComponent);
