import React, {createContext, useCallback, useContext, useEffect, useMemo, useState} from 'react';
import axios from 'axios';
import HomeRepairServiceIcon from '@mui/icons-material/HomeRepairService';
import DirectionsCarIcon from '@mui/icons-material/DirectionsCar';
import EventSeatIcon from '@mui/icons-material/EventSeat';
import DevicesOtherIcon from '@mui/icons-material/DevicesOther';
import AirplaneTicketIcon from '@mui/icons-material/AirplaneTicket';
import HealthAndSafetyIcon from '@mui/icons-material/HealthAndSafety';
import AirplanemodeActiveIcon from '@mui/icons-material/AirplanemodeActive';
import DirectionsBusFilledIcon from '@mui/icons-material/DirectionsBusFilled';
import DirectionsCarFilledIcon from '@mui/icons-material/DirectionsCarFilled';
import ElectricBoltIcon from '@mui/icons-material/ElectricBolt';
import LocalPrintshopIcon from '@mui/icons-material/LocalPrintshop';
import HeatPumpIcon from '@mui/icons-material/HeatPump';
import DevicesIcon from '@mui/icons-material/Devices';
import LivingIcon from '@mui/icons-material/Living';
import ConstructionIcon from '@mui/icons-material/Construction';
import EmojiFoodBeverageIcon from '@mui/icons-material/EmojiFoodBeverage';
import EngineeringIcon from '@mui/icons-material/Engineering';
import CellWifiIcon from '@mui/icons-material/CellWifi';
import Url from '../../api-configue';

/**
 * Property types = the 14 built-in ones (each has its own form and table) + custom types a manager adds.
 * A custom type borrows the form/table of a built-in type, its `template`.
 * Keep the built-in names in sync with backend/propertytypes/builtin.py.
 */

export interface CustomType {
    id: number;
    name: string;
    group: string;
    template: string;
}

export interface TypeEntry {
    key: string;
    template: string;
    custom: boolean;
    icon: React.ReactNode;
}

export interface TypeGroup {
    label: string;
    key: string;
    icon: React.ReactNode;
    children: TypeEntry[];
}

const builtIn = (key: string, icon: React.ReactNode): TypeEntry => ({key, template: key, custom: false, icon});

export const BUILT_IN_GROUPS: TypeGroup[] = [
    {
        label: 'تجهیزات', key: 'equipment', icon: <HomeRepairServiceIcon/>,
        children: [builtIn('تجهیزات فرودگاهی', <AirplaneTicketIcon/>), builtIn('تجهیزات ایمنی', <HealthAndSafetyIcon/>)],
    },
    {
        label: 'وسایل نقلیه', key: 'vehicle', icon: <DirectionsCarIcon/>,
        children: [
            builtIn('خودرو اداری', <DirectionsCarFilledIcon/>),
            builtIn('خودرو فرودگاهی', <DirectionsBusFilledIcon/>),
            builtIn('هواپیما', <AirplanemodeActiveIcon/>),
        ],
    },
    {
        label: 'اثاث', key: 'furniture', icon: <EventSeatIcon/>,
        children: [
            builtIn('اثاثه الکترونیکی', <ElectricBoltIcon/>),
            builtIn('اثاثه اداری', <LocalPrintshopIcon/>),
            builtIn('اثاثه تاسیساتی', <HeatPumpIcon/>),
            builtIn('اثاثه فرودگاهی', <LivingIcon/>),
            builtIn('اثاثه دیجیتالی', <DevicesIcon/>),
        ],
    },
    {
        label: 'اموال منقول', key: 'movable', icon: <DevicesOtherIcon/>,
        children: [
            builtIn('ابزار آلات غیر صنعتی', <ConstructionIcon/>),
            builtIn('ابزار آلات صنعتی', <EngineeringIcon/>),
            builtIn('امتیازات', <CellWifiIcon/>),
            builtIn('اقلام پشتیبانی', <EmojiFoodBeverageIcon/>),
        ],
    },
];

export const BUILT_IN_ENTRIES: TypeEntry[] = BUILT_IN_GROUPS.flatMap(group => group.children);

/** These templates have no repair flow, so types based on them are unavailable in the repair tab. */
export const NO_REPAIR_TEMPLATES = ['ابزار آلات غیر صنعتی', 'امتیازات', 'اقلام پشتیبانی'];

/** Built-in groups with the custom types added at the end of their group. */
export const buildGroups = (custom: CustomType[]): TypeGroup[] =>
    BUILT_IN_GROUPS.map(group => ({
        ...group,
        children: [
            ...group.children,
            ...custom
                .filter(type => type.group === group.label)
                .map(type => ({
                    key: type.name,
                    template: type.template,
                    custom: true,
                    icon: BUILT_IN_ENTRIES.find(entry => entry.key === type.template)?.icon,
                })),
        ],
    }));

interface PropertyTypesApi {
    custom: CustomType[];
    groups: TypeGroup[];
    loaded: boolean;
    reload: () => Promise<void>;
    /** Built-in name -> itself; custom name -> the built-in type it is based on. */
    templateOf: (name: string) => string;
}

const fallback: PropertyTypesApi = {
    custom: [],
    groups: BUILT_IN_GROUPS,
    loaded: true,
    reload: async () => undefined,
    templateOf: name => name,
};

const PropertyTypesContext = createContext<PropertyTypesApi>(fallback);
export const usePropertyTypes = () => useContext(PropertyTypesContext);

export const PropertyTypesProvider: React.FC<{ children: React.ReactNode }> = ({children}) => {
    const [custom, setCustom] = useState<CustomType[]>([]);
    const [loaded, setLoaded] = useState(false);

    const reload = useCallback(async () => {
        try {
            const {data} = await axios.get(`${Url}/api/property-types/`, {
                headers: {Authorization: 'Bearer ' + localStorage.getItem('access_token')},
            });
            setCustom(Array.isArray(data) ? data : []);
        } catch {
            setCustom([]); // older backend, or the user may not view property: only the built-in types show
        } finally {
            setLoaded(true);
        }
    }, []);

    useEffect(() => {
        void reload();
    }, [reload]);

    const value = useMemo<PropertyTypesApi>(() => ({
        custom,
        groups: buildGroups(custom),
        loaded,
        reload,
        templateOf: name => custom.find(type => type.name === name)?.template ?? name,
    }), [custom, loaded, reload]);

    return <PropertyTypesContext.Provider value={value}>{children}</PropertyTypesContext.Provider>;
};
