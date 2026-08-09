import { memo, useCallback } from 'react';
import type { ChangeEvent } from 'react';
import classNames from 'classnames/bind';
import style from './styles.module.scss';
import { Text } from '../text';
import type { ISelectProps } from './types';

const cn = classNames.bind(style);
const BLOCK_NAME = 'Select';

const SelectComponent = ({
    options,
    value,
    label,
    onChange,
    disabled,
    className,
    ...rest
}: ISelectProps) => {
    const handleSelectChange = useCallback((event: ChangeEvent<HTMLSelectElement>) => {
        onChange(event.target.value);
    }, [onChange]);

    const hasLabel = label !== undefined;

    return (
        <div className={cn(BLOCK_NAME, className)}>
            {hasLabel && (
                <Text variant="label" color="muted" className={cn(`${BLOCK_NAME}__label`)}>
                    {label}
                </Text>
            )}
            <div className={cn(`${BLOCK_NAME}__wrapper`)}>
                <select
                    className={cn(`${BLOCK_NAME}__input`)}
                    value={value}
                    onChange={handleSelectChange}
                    disabled={disabled}
                    {...rest}
                >
                    {options.map((option) => (
                        <option key={option.value} value={option.value}>
                            {option.label}
                        </option>
                    ))}
                </select>
                <div className={cn(`${BLOCK_NAME}__arrow`)}>▼</div>
            </div>
        </div>
    );
};

export const Select = memo(SelectComponent);
