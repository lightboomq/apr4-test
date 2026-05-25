import React from 'react';
import s from './app.module.css';

export const App = () => {
    React.useEffect(() => {
        const send_visit_date = async () => {
            try {
                const response = await fetch('http://localhost:5000/api/visits', {
                    method: 'POST',
                    headers: {
                        'Content-Type': 'application/json',
                    },
                    body: JSON.stringify({
                        apr_number: '4',
                    }),
                });
                if (!response.ok) {
                    throw new Error('Не удалось сохранить визит');
                }
                const data = await response.json();
            } catch (error) {
                console.error('Ошибка аналитики визитов:', error);
            }
        };

        send_visit_date();
    }, []);

    const [width, set_width] = React.useState('');
    const [lines, set_lines] = React.useState('');

    const calculate = () => {
        if (width[0] === '0' || lines[0] === '0' || width === '' || lines === '') return;

        const num_width = Number(width);
        const num_lines = Number(lines);

        if (!num_width || !num_lines || num_width > 1600 || num_lines > 30 || num_width < 30) return;

        const separator = 1730;
        const big_rings = 10 * 2;
        const small_rings = (num_lines - 1) * 5;
        const result = (separator - (num_width * num_lines + big_rings + small_rings)) / 2;

        if (result < 0) return 0;
        return Math.round(result);
    };
    return (
        <div className={s.container}>
            <h3 className={s.title}>КОРЕНЬ РАЗДЕЛИТЕЛЯ</h3>
            <input
                value={width}
                className={s.input_width}
                type='text'
                inputMode='numeric'
                placeholder='ш'
                onChange={(e) => {
                    const value = e.target.value;
                    if (/^\d*$/.test(value)) set_width(value);
                }}
            />
            <input
                value={lines}
                className={s.input_lines}
                type='text'
                inputMode='numeric'
                placeholder='к-во п'
                onChange={(e) => {
                    const value = e.target.value;
                    if (/^\d*$/.test(value)) set_lines(value);
                }}
            />
            <div className={s.result}>{calculate()}</div>
        </div>
    );
};
