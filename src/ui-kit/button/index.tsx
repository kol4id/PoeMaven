import type { ReactNode, ButtonHTMLAttributes } from "react";
import { memo } from 'react';
import classNames from 'classnames/bind';
import style from './styles.module.scss';
import { Text } from '../text';

const cn = classNames.bind(style);
const BLOCK_NAME = 'Button';

export type TButtonVariant = 'primary' | 'secondary' | 'outline' | 'ghost';
export type TButtonSize = 'sm' | 'md' | 'lg';

export interface IButtonProps extends ButtonHTMLAttributes<HTMLButtonElement> {
    children: ReactNode;
    variant?: TButtonVariant;
    size?: TButtonSize;
    isFullWidth?: boolean;
    isLoading?: boolean;
}

const ButtonComponent = ({
    children,
    variant = 'primary',
    size = 'md',
    isFullWidth,
    isLoading,
    className,
    disabled,
    ...rest
}: IButtonProps) => {
    const isDisabled = disabled || isLoading;

    return (
        <button
            className={cn(
                BLOCK_NAME,
                `${BLOCK_NAME}--variant-${variant}`,
                `${BLOCK_NAME}--size-${size}`,
                {
                    [`${BLOCK_NAME}--full-width`]: isFullWidth,
                    [`${BLOCK_NAME}--loading`]: isLoading,
                },
                className
            )}
            disabled={isDisabled}
            {...rest}
        >
            {isLoading ? (
                <span className={cn(`${BLOCK_NAME}__spinner`)}>Loading...</span>
            ) : (
                <Text
                    as="span"
                    variant={size === 'sm' ? 'body-compact-bold' : 'body-bold'}
                    color="inherit"
                >
                    {children}
                </Text>
            )}
        </button>
    );
};

export const Button = memo(ButtonComponent);
