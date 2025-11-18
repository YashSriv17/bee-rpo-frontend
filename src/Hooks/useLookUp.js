import { useSelector } from "react-redux";
import { useMemo } from "react";

export const useStateName = () => {
    const { states } = useSelector(state => state.commonState);

    const stateMap = useMemo(() => {
        const map = {};
        states?.forEach(s => {
            map[s.state_code] = s.state_name;
        });
        return map;
    }, [states]);
    return (code) => stateMap[code] || code;
};

export const useSectorName = () => {
    const { sectorTypes } = useSelector(state => state.commonState);

    const sectorMap = useMemo(() => {
        const map = {};
        sectorTypes?.forEach(s => {
            map[s.sector_code] = s.sector_name;
        });
        return map;
    }, [sectorTypes]);
    return (code) => sectorMap[code] || code;
}

export const useHeaderName = (opposite = false) => {
    const { role_code, entity_type } = useSelector(state => state.login);
    const answer1 = () => {
        if (entity_type === 'DISCOM') {
            return 'MD/CMD';
        } else if (entity_type === 'INDUSTRY') {
            return 'Plant Head';
        }
    }
    const answer2 = () => {
        if (entity_type === 'DISCOM') {
            return 'Energy Manager';
        } else if (entity_type === 'INDUSTRY') {
            return 'Energy Manager';
        }
    }

    if (role_code === 'SLR') {
        return opposite ? answer2() : answer1();
    } else if (role_code == 'USR') {
        return opposite ? answer1() : answer2();
    } else
        return role_code;
}

export const useFY = () => {
    const { financialYears } = useSelector(state => state.commonState);
    const fyMap = useMemo(() => {
        const map = {};
        financialYears?.forEach(f => {
            // store by id for quick lookup
            map[f.id] = f.fy_code;
        });
        return map;
    }, [financialYears]);

    return (fy_id) => {
        if (fy_id === undefined || fy_id === null || fy_id === '') return '';
        // try direct match, then numeric coercion fallback
        return fyMap[fy_id] ?? fyMap[Number(fy_id)] ?? '';
    };
}