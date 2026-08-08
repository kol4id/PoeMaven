import type { ReactNode } from "react";
import { memo } from 'react';
import classNames from 'classnames/bind';
import style from './styles.module.scss';

const cn = classNames.bind(style);
const BLOCK_NAME = 'Text';

export type TTextVariant =
    | 'body-large'
    | 'body-large-bold'
    | 'body'
    | 'body-bold'
    | 'body-compact'
    | 'body-compact-bold'
    | 'label'
    | 'heading-1'
    | 'heading-2'
    | 'heading-3';

export type TTextColor =
    | 'primary'
    | 'secondary'
    | 'muted'
    | 'destructive'
    | 'brand'
    | 'warning'
    | 'inherit';

export interface ITextProps {
    children: ReactNode;
    variant?: TTextVariant;
    color?: TTextColor;
    className?: string;
    as?: 'p' | 'span' | 'h1' | 'h2' | 'h3' | 'h4' | 'h5' | 'h6' | 'div';
}

const TextComponent = ({
    children,
    variant = 'body',
    color = 'primary',
    className,
    as: Component = 'span',
}: ITextProps) => {
    return (
        <Component
            className={cn(
                BLOCK_NAME,
                `${BLOCK_NAME}--variant-${variant}`,
                `${BLOCK_NAME}--color-${color}`,
                className
            )}
        >
            {children}
        </Component>
    );
};

export const Text = memo(TextComponent);
