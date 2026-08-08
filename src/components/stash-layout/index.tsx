import type { ReactNode } from "react";
import { memo } from 'react';
import classNames from 'classnames/bind';
import style from './styles.module.scss';

const cn = classNames.bind(style);
const BLOCK_NAME = 'StashLayout';

export interface IStashLayoutProps {
    sidebar: ReactNode;
    children: ReactNode;
}

const StashLayoutComponent = ({ sidebar, children }: IStashLayoutProps) => {
    return (
        <main className={cn(BLOCK_NAME)}>
            <div className={cn(`${BLOCK_NAME}__container`)}>
                <aside className={cn(`${BLOCK_NAME}__sidebar`)}>
                    {sidebar}
                </aside>
                <section className={cn(`${BLOCK_NAME}__content`)}>
                    {children}
                </section>
            </div>
        </main>
    );
};

export const StashLayout = memo(StashLayoutComponent);
