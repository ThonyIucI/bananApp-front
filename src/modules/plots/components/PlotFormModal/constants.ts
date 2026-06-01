export interface SubPlotRow {
    id?: string;
    name: string;
    areaHectares: string;
    responsibleUserId: string;
}

export interface PlotFormValues {
    name: string;
    sectorId: string;
    ownerUserId: string;
    workerUserId: string;
    cropTypeId: string;
    areaHectares: string;
    cadastralCode: string;
    latitude: string;
    longitude: string;
    altitude: string;
    subPlots: SubPlotRow[];
}

export const PLOT_FORM_DEFAULT_VALUES: PlotFormValues = {
    name: '',
    sectorId: '',
    ownerUserId: '',
    workerUserId: '',
    cropTypeId: '',
    areaHectares: '',
    cadastralCode: '',
    latitude: '',
    longitude: '',
    altitude: '',
    subPlots: [],
};
