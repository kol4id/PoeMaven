import { useState, useMemo, useCallback, useEffect, memo } from 'react';
import type { ChangeEvent } from 'react';
import classNames from 'classnames/bind';
import { StashLayout } from '../stash-layout';
import { StashSidebar } from '../stash-sidebar';
import { StashSummary } from '../stash-summary';
import { StashTable } from '../stash-table';
import { Select } from '../../ui-kit/select';
import { Button } from '../../ui-kit/button';
import { Text } from '../../ui-kit/text';
import { MOCK_TABS, MOCK_ITEMS } from './constants';
import { priceStashItems } from './utils';
import { getPricesForCategory, POE_NINJA_CATEGORIES, getDivineRatio, fetchActiveLeagues, getDefaultLeague } from '../../services/poe-ninja';
import type { IUnifiedPriceEntry, TPoeNinjaCategoryType } from '../../services/poe-ninja/types';
import type { IStashItem } from '../stash-table';
import type { TActiveMode } from './types';
import style from './styles.module.scss';

const cn = classNames.bind(style);
const BLOCK_NAME = 'StashPage';

const StashPageComponent = () => {
    // UI state
    const [leaguesList, setLeaguesList] = useState<readonly string[]>(['Settlers', 'Standard', 'Hardcore']);
    const [selectedLeague, setSelectedLeague] = useState<string>('Settlers');
    const [activeMode, setActiveMode] = useState<TActiveMode>('stash');
    const [activeTabId, setActiveTabId] = useState<string>('1');
    const [activeCategoryType, setActiveCategoryType] = useState<TPoeNinjaCategoryType>('Currency');
    const [searchQuery, setSearchQuery] = useState<string>('');
    const [isRefreshing, setIsRefreshing] = useState<boolean>(false);

    // Dynamic price data state
    const [priceData, setPriceData] = useState<Record<string, readonly IUnifiedPriceEntry[]>>({});
    const [divineRatio, setDivineRatio] = useState<number>(150);

    // Fetch dynamic leagues on mount
    useEffect(() => {
        let isCurrent = true;
        const loadLeagues = async () => {
            const fetchedLeagues = await fetchActiveLeagues();
            if (isCurrent && fetchedLeagues.length > 0) {
                setLeaguesList(fetchedLeagues);
                const defaultLeague = getDefaultLeague(fetchedLeagues);
                setSelectedLeague(defaultLeague);
            }
        };
        loadLeagues();
        return () => {
            isCurrent = false;
        };
    }, []);

    // Map leagues list to Select options
    const leagueOptions = useMemo(() => {
        return leaguesList.map(league => ({
            value: league,
            label: league,
        }));
    }, [leaguesList]);

    // Fetch and store prices for a category
    const fetchCategoryData = useCallback(async (
        league: string,
        categoryType: TPoeNinjaCategoryType,
        forceRefresh: boolean = false
    ) => {
        try {
            const freshPrices = await getPricesForCategory(league, categoryType, forceRefresh);
            setPriceData(previousPrices => ({
                ...previousPrices,
                [`${league}_${categoryType}`]: freshPrices,
            }));
        } catch (error) {
            console.error(`Failed to fetch prices for ${categoryType}:`, error);
        }
    }, []);

    // Get current prices for selected league & category
    const currentPriceEntries = useMemo((): readonly IUnifiedPriceEntry[] => {
        const key = `${selectedLeague}_${activeCategoryType}`;
        return priceData[key] || [];
    }, [priceData, selectedLeague, activeCategoryType]);

    // Handle initial loading and category change in explorer mode
    useEffect(() => {
        let isCurrent = true;

        const initializePrices = async () => {
            if (activeMode === 'explorer') {
                setIsRefreshing(true);
                await fetchCategoryData(selectedLeague, activeCategoryType);
                if (isCurrent) {
                    setIsRefreshing(false);
                }
            }
        };

        initializePrices();

        return () => {
            isCurrent = false;
        };
    }, [activeMode, selectedLeague, activeCategoryType, fetchCategoryData]);

    // Handler: League selection change
    const handleLeagueChange = useCallback((value: string) => {
        setSelectedLeague(value);
    }, []);

    // Handler: Mode switching
    const handleSetStashMode = useCallback(() => {
        setActiveMode('stash');
    }, []);

    const handleSetExplorerMode = useCallback(() => {
        setActiveMode('explorer');
    }, []);

    // Handler: Search text field changes
    const handleSearchChange = useCallback((event: ChangeEvent<HTMLInputElement>) => {
        setSearchQuery(event.target.value);
    }, []);

    // Fetch prices for all stash categories to update stash values
    const handleRefreshAllStash = useCallback(async () => {
        setIsRefreshing(true);
        try {
            const freshDivineRatio = await getDivineRatio(selectedLeague);
            setDivineRatio(freshDivineRatio);

            await Promise.all([
                fetchCategoryData(selectedLeague, 'Currency', true),
                fetchCategoryData(selectedLeague, 'Fragment', true),
                fetchCategoryData(selectedLeague, 'DivinationCard', true),
                fetchCategoryData(selectedLeague, 'Essence', true),
                fetchCategoryData(selectedLeague, 'Fossil', true),
            ]);
        } catch (error) {
            console.error('Failed to refresh stash prices:', error);
        } finally {
            setIsRefreshing(false);
        }
    }, [selectedLeague, fetchCategoryData]);

    const handleRefreshExplorer = useCallback(async () => {
        setIsRefreshing(true);
        await fetchCategoryData(selectedLeague, activeCategoryType, true);
        setIsRefreshing(false);
    }, [selectedLeague, activeCategoryType, fetchCategoryData]);

    const handleTabSelect = useCallback((id: string) => {
        if (activeMode === 'stash') {
            setActiveTabId(id);
        } else {
            setActiveCategoryType(id as TPoeNinjaCategoryType);
            setSearchQuery('');
        }
    }, [activeMode]);

    // Derived State: Priced Stash items map
    const pricedStashMap = useMemo(() => {
        const result: Record<string, readonly IStashItem[]> = {};

        const categoryMap: Record<string, TPoeNinjaCategoryType> = {
            '1': 'Currency',
            '2': 'Fragment',
            '3': 'DivinationCard',
            '4': 'Essence',
            '5': 'Fossil',
        };

        for (const tabId of Object.keys(MOCK_ITEMS)) {
            const rawItems = MOCK_ITEMS[tabId];
            const categoryType = categoryMap[tabId];
            const key = `${selectedLeague}_${categoryType}`;
            const entries = priceData[key] || [];
            result[tabId] = priceStashItems(rawItems, entries, divineRatio);
        }

        return result;
    }, [priceData, selectedLeague, divineRatio]);

    // Derived State: Current active items in Stash
    const currentStashItems = useMemo((): readonly IStashItem[] => {
        return pricedStashMap[activeTabId] || [];
    }, [pricedStashMap, activeTabId]);

    // Derived State: Tab sums for Sidebar
    const tabsWithActiveState = useMemo(() => {
        if (activeMode === 'stash') {
            return MOCK_TABS.map(tabItem => {
                const itemsInTab = pricedStashMap[tabItem.id] || [];
                const totalInDivines = itemsInTab.reduce((accumulator, itemDetail) => accumulator + (itemDetail.totalPrice || 0), 0);
                return {
                    ...tabItem,
                    value: parseFloat(totalInDivines.toFixed(1)),
                    isActive: tabItem.id === activeTabId
                };
            });
        }

        return POE_NINJA_CATEGORIES.map(category => {
            const key = `${selectedLeague}_${category.type}`;
            const cachedCount = priceData[key]?.length || 0;
            return {
                id: category.type,
                name: category.name,
                value: cachedCount,
                currency: 'items',
                isActive: category.type === activeCategoryType,
            };
        });
    }, [activeMode, activeTabId, activeCategoryType, pricedStashMap, selectedLeague, priceData]);

    // Derived State: Total net worth in Divines
    const totalNetWorth = useMemo(() => {
        return MOCK_TABS.reduce((accumulator, tabItem) => {
            const itemsInTab = pricedStashMap[tabItem.id] || [];
            const tabTotal = itemsInTab.reduce((innerAccumulator, itemDetail) => innerAccumulator + (itemDetail.totalPrice || 0), 0);
            return accumulator + tabTotal;
        }, 0);
    }, [pricedStashMap]);

    // Derived State: Filtered Explorer items
    const mappedExplorerItems = useMemo((): readonly IStashItem[] => {
        if (activeMode !== 'explorer') {
            return [];
        }

        const query = searchQuery.trim().toLowerCase();
        const filtered = currentPriceEntries.filter(entry =>
            entry.name.toLowerCase().includes(query) ||
            (entry.details && entry.details.toLowerCase().includes(query))
        );

        return filtered.map(entry => ({
            id: entry.id,
            iconUrl: entry.iconUrl,
            name: entry.details ? `${entry.name} (${entry.details})` : entry.name,
            quantity: 1,
            pricePerUnit: entry.priceInChaos,
            totalPrice: entry.priceInDivines,
        }));
    }, [activeMode, currentPriceEntries, searchQuery]);

    const isStashModeActive = activeMode === 'stash';
    const isExplorerModeActive = activeMode === 'explorer';

    const sidebar = (
        <div className={cn(`${BLOCK_NAME}__sidebar-container`)}>
            <div className={cn(`${BLOCK_NAME}__league-container`)}>
                <Select
                    options={leagueOptions}
                    value={selectedLeague}
                    onChange={handleLeagueChange}
                    label="League"
                    disabled={isRefreshing}
                />
            </div>
            <div className={cn(`${BLOCK_NAME}__mode-switcher`)}>
                <Button
                    variant={isStashModeActive ? 'primary' : 'outline'}
                    onClick={handleSetStashMode}
                    isFullWidth
                    disabled={isRefreshing}
                >
                    My Stash
                </Button>
                <Button
                    variant={isExplorerModeActive ? 'primary' : 'outline'}
                    onClick={handleSetExplorerMode}
                    isFullWidth
                    disabled={isRefreshing}
                >
                    Price Explorer
                </Button>
            </div>
            <StashSidebar
                tabs={tabsWithActiveState}
                onTabSelect={handleTabSelect}
            />
        </div>
    );

    return (
        <StashLayout sidebar={sidebar}>
            {isStashModeActive ? (
                <>
                    <StashSummary
                        totalValue={parseFloat(totalNetWorth.toFixed(1))}
                        onRefresh={handleRefreshAllStash}
                        isRefreshing={isRefreshing}
                    />
                    <StashTable
                        items={currentStashItems}
                        currencyName="Div"
                        isLoading={isRefreshing}
                    />
                </>
            ) : (
                <>
                    <div className={cn(`${BLOCK_NAME}__explorer-header`)}>
                        <div className={cn(`${BLOCK_NAME}__explorer-row`)}>
                            <div>
                                <Text variant="heading-2">
                                    {POE_NINJA_CATEGORIES.find(category => category.type === activeCategoryType)?.name || activeCategoryType}
                                </Text>
                                <div style={{ display: 'flex', gap: '8px', marginTop: '4px' }}>
                                    <Text variant="body-compact" color="muted">
                                        Total Prices: {currentPriceEntries.length} items
                                    </Text>
                                </div>
                            </div>
                            <div style={{ display: 'flex', gap: '12px', alignItems: 'center' }}>
                                <input
                                    type="text"
                                    className={cn(`${BLOCK_NAME}__search-input`)}
                                    placeholder="Search item..."
                                    value={searchQuery}
                                    onChange={handleSearchChange}
                                />
                                <Button
                                    variant="secondary"
                                    onClick={handleRefreshExplorer}
                                    isLoading={isRefreshing}
                                >
                                    Refresh Category
                                </Button>
                            </div>
                        </div>
                    </div>
                    <StashTable
                        items={mappedExplorerItems}
                        currencyName="Chaos/Div"
                        isLoading={isRefreshing}
                    />
                </>
            )}
        </StashLayout>
    );
};

export const StashPage = memo(StashPageComponent);
