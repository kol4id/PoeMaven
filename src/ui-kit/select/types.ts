import type { SelectHTMLAttributes } from 'react';

export interface ISelectOption {
    readonly value: string;
    readonly label: string;
}

export interface ISelectProps extends Omit<SelectHTMLAttributes<HTMLSelectElement>, 'onChange'> {
    readonly options: readonly ISelectOption[];
    readonly value: string;
    readonly label?: string;
    readonly onChange: (value: string) => void;
}
